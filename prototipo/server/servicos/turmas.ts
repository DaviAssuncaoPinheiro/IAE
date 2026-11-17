/** Lado do professor e do monitor: turmas, painel e cota, calculados a partir do banco. */
import type {
  AlunoPainel,
  CotaEntrada,
  CotaTurma,
  Dimensao,
  EntrarTurmaEntrada,
  EntrarTurmaResposta,
  EtapaDesafio,
  NovaTurmaEntrada,
  PainelTurma,
  ResultadoBanca,
  SituacaoAluno,
  StatusEntrega,
  TipoVerificacao,
  TurmaResumo,
} from '../../shared/contrato.ts';
import { randomBytes } from 'node:crypto';
import { iniciais } from '../auth.ts';
import { exec, todos, um, type Banco } from '../db.ts';
import { ErroHttp, erros } from '../http.ts';
import { formatarDecimal, formatarNumero } from '../motor/custo.ts';
import { ROTULO_VERIFICACAO, VERIFICACOES } from '../motor/testes.ts';
import { agora, agoraIso, periodoDe } from '../tempo.ts';
import { COTA_PADRAO, cotaDaTurma, salvarCota, usadoTurma, usadoUsuario } from './cota.ts';
import { listarAtribuicoes } from './entregas.ts';
import { novoId } from './ids.ts';

interface LinhaTurma {
  id: string;
  nome: string;
  disciplina: string;
  semestre: string;
  turno: 'manha' | 'tarde' | 'noite';
  codigo_convite: string;
  professor_id: string;
  criada_em: string;
}

interface EntregaPainel {
  id: string;
  estudante_id: string;
  status: StatusEntrega;
  especificacao_json: string;
  salvo_em: string;
}

/** Progresso de uma entrega de 0 a 1, pela etapa alcançada. */
export function progressoDaEntrega(e: EntregaPainel | null): number {
  if (!e) return 0;
  switch (e.status) {
    case 'rascunho':
      return especificacaoVazia(e.especificacao_json) ? 0 : 0.15;
    case 'especificacao_enviada':
      return 0.35;
    case 'agente_pronto':
      return 0.5;
    case 'avaliada':
      return 0.75;
    case 'finalizada':
      return 1;
  }
}

function especificacaoVazia(json: string): boolean {
  const e = JSON.parse(json) as { objetivo?: string; entradas?: string; saidas?: string; etapas?: string[]; criterios?: unknown[] };
  return !e.objetivo?.trim() && !e.entradas?.trim() && !e.saidas?.trim() && !(e.etapas ?? []).some((x) => x.trim()) && !(e.criterios ?? []).length;
}

function estudantesDaTurma(db: Banco, turmaId: string): { id: string; nome: string }[] {
  return todos(db, "SELECT u.id, u.nome FROM matricula m JOIN usuario u ON u.id = m.usuario_id WHERE m.turma_id = ? AND m.papel = 'estudante' ORDER BY u.nome", turmaId);
}

export function turmaResumo(db: Banco, t: LinhaTurma): TurmaResumo {
  const estudantes = estudantesDaTurma(db, t.id);
  const atribs = listarAtribuicoes(db, [t.id]);
  let progressoMedio = 0;
  if (atribs.length && estudantes.length) {
    const entregas = todos<EntregaPainel>(db, 'SELECT * FROM entrega WHERE atribuicao_id = ?', atribs[0].id);
    const porAluno = new Map(entregas.map((e) => [e.estudante_id, e]));
    progressoMedio = estudantes.reduce((s, a) => s + progressoDaEntrega(porAluno.get(a.id) ?? null), 0) / estudantes.length;
  }
  return {
    id: t.id,
    nome: t.nome,
    disciplina: t.disciplina,
    semestre: t.semestre,
    turno: t.turno,
    codigoConvite: t.codigo_convite,
    estudantes: estudantes.length,
    progressoMedio: Math.round(progressoMedio * 100) / 100,
    atribuicoes: atribs.length,
  };
}

export function linhaTurma(db: Banco, id: string): LinhaTurma | null {
  return um<LinhaTurma>(db, 'SELECT * FROM turma WHERE id = ?', id);
}

export function listarTurmas(db: Banco, ids: string[]): TurmaResumo[] {
  return ids.map((id) => linhaTurma(db, id)).filter((t): t is LinhaTurma => !!t).map((t) => turmaResumo(db, t));
}

const TURNOS = ['manha', 'tarde', 'noite'];

export function criarTurma(db: Banco, professorId: string, corpo: unknown): TurmaResumo {
  const o = (corpo && typeof corpo === 'object' ? corpo : {}) as Partial<NovaTurmaEntrada>;
  const nome = typeof o.nome === 'string' ? o.nome.trim() : '';
  const disciplina = typeof o.disciplina === 'string' ? o.disciplina.trim() : '';
  const semestre = typeof o.semestre === 'string' ? o.semestre.trim() : '';
  if (nome.length < 3) throw erros.invalido('Dê um nome à turma com pelo menos 3 caracteres.');
  if (nome.length > 80) throw erros.invalido('O nome da turma pode ter no máximo 80 caracteres.');
  if (disciplina.length < 3) throw erros.invalido('Informe a disciplina da turma.');
  if (!/^\d{4}\.[12]$/.test(semestre)) throw erros.invalido('Informe o semestre no formato 2026.1 ou 2026.2.');
  if (!TURNOS.includes(o.turno as string)) throw erros.invalido('Escolha o turno: manhã, tarde ou noite.');
  const repetida = um(db, 'SELECT id FROM turma WHERE professor_id = ? AND lower(nome) = lower(?) AND semestre = ?', professorId, nome, semestre);
  if (repetida) throw erros.invalido('Você já tem uma turma com esse nome neste semestre.');
  const id = novoId('tur');
  let codigo = '';
  do {
    const letras = nome
      .normalize('NFD')
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');
    codigo = `${letras}-${randomBytes(2).toString('hex').toUpperCase()}`;
  } while (um(db, 'SELECT id FROM turma WHERE codigo_convite = ?', codigo));
  exec(
    db,
    'INSERT INTO turma (id, nome, disciplina, semestre, turno, codigo_convite, professor_id, criada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    id,
    nome,
    disciplina,
    semestre,
    o.turno as string,
    codigo,
    professorId,
    agoraIso(),
  );
  salvarCota(db, id, { ...COTA_PADRAO });
  return turmaResumo(db, linhaTurma(db, id)!);
}

/* ───────────── Entrar com o código de convite ───────────── */

/** Matricula o estudante na turma do código. 400 para código desconhecido, 409 se já está na turma. */
export function entrarNaTurma(db: Banco, estudanteId: string, corpo: unknown): EntrarTurmaResposta {
  const o = (corpo && typeof corpo === 'object' ? corpo : {}) as Partial<EntrarTurmaEntrada>;
  const codigo = typeof o.codigo === 'string' ? o.codigo.trim().toUpperCase() : '';
  if (!codigo) throw erros.invalido('Digite o código de convite que o professor passou.');
  const t = um<{ id: string; nome: string }>(db, 'SELECT id, nome FROM turma WHERE upper(codigo_convite) = ?', codigo);
  if (!t) throw erros.invalido('Não encontramos uma turma com esse código. Confira com o professor.');
  if (um(db, 'SELECT turma_id FROM matricula WHERE usuario_id = ? AND turma_id = ?', estudanteId, t.id)) {
    throw new ErroHttp(409, 'invalido', `Você já está na turma ${t.nome}.`);
  }
  exec(db, "INSERT INTO matricula (usuario_id, turma_id, papel, criada_em) VALUES (?, ?, 'estudante', ?)", estudanteId, t.id, agoraIso());
  return { turmaId: t.id, turmaNome: t.nome };
}

/* ───────────── Painel ───────────── */

/** Dias de calendário entre hoje e o prazo, na hora local (a mesma regra da tela do estudante). */
function diasDeCalendario(prazoIso: string, hoje: Date): number {
  const fim = new Date(prazoIso);
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((dia(fim) - dia(hoje)) / 86_400_000);
}

function etapaDoStatus(status: StatusEntrega): EtapaDesafio {
  switch (status) {
    case 'rascunho':
      return 'especificacao';
    case 'especificacao_enviada':
      return 'montagem';
    case 'agente_pronto':
      return 'execucao';
    case 'avaliada':
    case 'finalizada':
      return 'diario';
  }
}

export function painelTurma(db: Banco, turmaId: string, atribuicaoId?: string | null): PainelTurma {
  const t = linhaTurma(db, turmaId);
  if (!t) throw erros.naoEncontrado('Turma não encontrada.');
  const atribs = listarAtribuicoes(db, [turmaId]);
  const atribuicao = (atribuicaoId ? atribs.find((a) => a.id === atribuicaoId) : atribs[0]) ?? null;
  const estudantes = estudantesDaTurma(db, turmaId);
  const entregas = atribuicao ? todos<EntregaPainel>(db, 'SELECT * FROM entrega WHERE atribuicao_id = ?', atribuicao.id) : [];
  const porAluno = new Map(entregas.map((e) => [e.estudante_id, e]));
  const diasAtePrazo = atribuicao ? (new Date(atribuicao.prazo).getTime() - agora().getTime()) / 86_400_000 : Infinity;
  const periodo = periodoDe(agora());

  const falhasPorVerificacao = new Map<TipoVerificacao, number>();
  let comBanca = 0;
  const somaDim: Record<Dimensao, number> = { funciona: 0, seguro: 0, etico: 0, custo: 0 };

  const alunos: AlunoPainel[] = estudantes.map((a) => {
    const e = porAluno.get(a.id) ?? null;
    const tokens = usadoUsuario(db, a.id, periodo);
    const base = { id: a.id, nome: a.nome, iniciais: iniciais(a.nome), tokens };
    const naoIniciada = !e || (e.status === 'rascunho' && especificacaoVazia(e.especificacao_json));
    if (!e || naoIniciada) {
      const urgente = !!atribuicao && diasAtePrazo >= 0 && diasAtePrazo <= 5;
      const dias = atribuicao ? Math.max(0, diasDeCalendario(atribuicao.prazo, agora())) : 0;
      const quando = dias === 0 ? 'termina hoje' : dias === 1 ? 'termina amanhã' : `termina em ${dias} dias`;
      return {
        ...base,
        situacao: (urgente ? 'precisa_ajuda' : 'nao_iniciada') as SituacaoAluno,
        etapa: null,
        notaFinal: null,
        notas: null,
        dicasUsadas: 0,
        motivo: urgente ? `Ainda não começou e o prazo ${quando}.` : null,
        atualizadoEm: e ? e.salvo_em : null,
        entregaId: e ? e.id : null,
      };
    }
    const bancaLinha = um<{ resultado_json: string }>(db, 'SELECT resultado_json FROM banca WHERE entrega_id = ? ORDER BY criada_em DESC, rowid DESC LIMIT 1', e.id);
    const banca = bancaLinha ? (JSON.parse(bancaLinha.resultado_json) as ResultadoBanca) : null;
    const dicas = todos<{ nivel_dica: number }>(db, "SELECT nivel_dica FROM interacao_tutor WHERE entrega_id = ? AND autor = 'tutor' AND nivel_dica IS NOT NULL", e.id);
    const nivel3 = dicas.filter((d) => d.nivel_dica === 3).length;
    if (banca) {
      comBanca++;
      for (const n of banca.notas) somaDim[n.dimensao] += n.nota;
      const reprovadas = new Set(banca.casos.filter((c) => !c.aprovado).map((c) => c.verificacao));
      for (const v of reprovadas) falhasPorVerificacao.set(v, (falhasPorVerificacao.get(v) ?? 0) + 1);
    }
    let situacao: SituacaoAluno = e.status === 'finalizada' ? 'finalizada' : 'em_andamento';
    let motivo: string | null = null;
    if (situacao !== 'finalizada') {
      const motivos: string[] = [];
      if (banca && banca.notaFinal < 6) motivos.push(`Nota ${formatarDecimal(banca.notaFinal, 1)} na última banca, abaixo de 6.`);
      if (nivel3 >= 3) motivos.push(`Pediu ${nivel3} dicas de nível 3 ao tutor.`);
      if (motivos.length) {
        situacao = 'precisa_ajuda';
        motivo = motivos.join(' ');
      }
    }
    return {
      ...base,
      situacao,
      etapa: etapaDoStatus(e.status),
      notaFinal: banca ? banca.notaFinal : null,
      notas: banca ? banca.notas : null,
      dicasUsadas: dicas.length,
      motivo,
      atualizadoEm: e.salvo_em,
      entregaId: e.id,
    };
  });

  const ordem: Record<SituacaoAluno, number> = { precisa_ajuda: 0, em_andamento: 1, nao_iniciada: 2, finalizada: 3 };
  alunos.sort((a, b) => ordem[a.situacao] - ordem[b.situacao] || a.nome.localeCompare(b.nome, 'pt-BR'));

  const progressoMedio = estudantes.length
    ? Math.round((estudantes.reduce((s, a) => s + progressoDaEntrega(porAluno.get(a.id) ?? null), 0) / estudantes.length) * 100) / 100
    : 0;

  const errosLista = VERIFICACOES.filter((v) => falhasPorVerificacao.has(v))
    .map((v) => ({ verificacao: v, rotulo: ROTULO_VERIFICACAO[v], fracao: Math.round((falhasPorVerificacao.get(v)! / comBanca) * 100) / 100 }))
    .sort((a, b) => b.fracao - a.fracao);

  const dims: Dimensao[] = ['funciona', 'seguro', 'etico', 'custo'];
  return {
    turma: turmaResumo(db, t),
    atribuicao,
    finalizadas: alunos.filter((a) => a.situacao === 'finalizada').length,
    total: alunos.length,
    progressoMedio,
    precisamAjuda: alunos.filter((a) => a.situacao === 'precisa_ajuda').length,
    erros: errosLista,
    dimensoes: dims.map((d) => ({ dimensao: d, media: comBanca ? Math.round((somaDim[d] / comBanca) * 10) / 10 : null })),
    alunos,
  };
}

/* ───────────── Cota ───────────── */

export function cotaTurma(db: Banco, turmaId: string): CotaTurma {
  const periodo = periodoDe(agora());
  const cfg = cotaDaTurma(db, turmaId, periodo);
  const estudantes = estudantesDaTurma(db, turmaId);
  const [ano, mes] = periodo.split('-').map(Number);
  const hoje = agora();
  const ultimoDia = periodoDe(hoje) === periodo ? hoje.getUTCDate() : new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const porDia = new Map(
    todos<{ dia: string; t: number }>(
      db,
      'SELECT substr(criado_em, 1, 10) AS dia, SUM(tokens) AS t FROM uso_modelo WHERE turma_id = ? AND substr(criado_em, 1, 7) = ? GROUP BY dia',
      turmaId,
      periodo,
    ).map((r) => [r.dia, r.t]),
  );
  const usoPorDia: { dia: string; tokens: number }[] = [];
  for (let d = 1; d <= ultimoDia; d++) {
    const dia = `${periodo}-${String(d).padStart(2, '0')}`;
    usoPorDia.push({ dia, tokens: porDia.get(dia) ?? 0 });
  }
  const usoPorEstudante = estudantes.map((a) => ({ usuarioId: a.id, nome: a.nome, tokens: usadoUsuario(db, a.id, periodo) }));
  const maioresConsumos = usoPorEstudante
    .map((a) => ({ ...a, limite: cfg.limitePorEstudante }))
    .filter((a) => a.tokens > 0)
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, 5);
  return {
    turmaId,
    periodo,
    tetoTurma: cfg.tetoTurma,
    limitePorEstudante: cfg.limitePorEstudante,
    alerta: cfg.alerta,
    usadoTurma: usadoTurma(db, turmaId, periodo),
    estudantes: estudantes.length,
    usoPorDia,
    maioresConsumos,
    usoPorEstudante,
  };
}

export function atualizarCota(db: Banco, turmaId: string, corpo: unknown): CotaTurma {
  const o = (corpo && typeof corpo === 'object' ? corpo : {}) as Partial<CotaEntrada>;
  // Só números de verdade: texto como "1000" é recusado, e há um teto de sanidade de 100 milhões de tokens.
  const MAXIMO = 100_000_000;
  const teto = typeof o.tetoTurma === 'number' ? o.tetoTurma : NaN;
  const limite = typeof o.limitePorEstudante === 'number' ? o.limitePorEstudante : NaN;
  const alerta = typeof o.alerta === 'number' ? o.alerta : NaN;
  if (!Number.isInteger(teto) || teto <= 0 || teto > MAXIMO) throw erros.invalido('O teto da turma precisa ser um número inteiro de tokens entre 1 e 100.000.000.');
  if (!Number.isInteger(limite) || limite <= 0 || limite > MAXIMO) throw erros.invalido('O limite por estudante precisa ser um número inteiro de tokens entre 1 e 100.000.000.');
  if (!Number.isFinite(alerta) || alerta <= 0 || alerta >= 1) throw erros.invalido('O aviso precisa ser uma fração entre 0 e 1, por exemplo 0,8.');
  const n = estudantesDaTurma(db, turmaId).length;
  if (limite * n > teto) {
    throw erros.invalido(
      `O limite por estudante vezes ${n} estudantes dá ${formatarNumero(limite * n)} tokens, mais que o teto de ${formatarNumero(teto)}. Aumente o teto ou diminua o limite.`,
    );
  }
  salvarCota(db, turmaId, { tetoTurma: teto, limitePorEstudante: limite, alerta: Math.round(alerta * 100) / 100 });
  return cotaTurma(db, turmaId);
}
