import type * as C from '@shared/contrato';

export class ApiErro extends Error {
  status: number;
  codigo?: C.ErroApi['codigo'];
  constructor(status: number, corpo: C.ErroApi) {
    super(corpo.erro);
    this.status = status;
    this.codigo = corpo.codigo;
  }
}

async function req<T>(metodo: 'GET' | 'POST' | 'PUT', caminho: string, corpo?: unknown): Promise<T> {
  let r: Response;
  const body = corpo === undefined ? undefined : JSON.stringify(corpo);
  try {
    r = await fetch(`/api${caminho}`, {
      method: metodo,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body,
      // Gravações (PUT) continuam mesmo se a página fechar ou recarregar no meio. O navegador limita keepalive a 64 KB.
      keepalive: metodo === 'PUT' && body !== undefined && new TextEncoder().encode(body).length < 60_000,
    });
  } catch {
    throw new ApiErro(0, { erro: 'Sem conexão com o servidor. Verifique se ele está rodando.' });
  }
  const texto = await r.text();
  const dados = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new ApiErro(r.status, (dados as C.ErroApi) ?? { erro: 'Erro inesperado.' });
  return dados as T;
}

const enc = encodeURIComponent;

export const api = {
  auth: {
    login: (e: C.LoginEntrada) => req<C.UsuarioPublico>('POST', '/auth/login', e),
    sair: () => req<{ ok: true }>('POST', '/auth/sair'),
    eu: () => req<C.UsuarioPublico>('GET', '/auth/eu'),
  },
  demo: { reiniciar: () => req<{ ok: true }>('POST', '/demo/reiniciar') },

  estudante: {
    inicio: () => req<C.InicioEstudante>('GET', '/estudante/inicio'),
    uso: () => req<C.UsoIA>('GET', '/estudante/uso'),
  },
  modulos: {
    obter: (id: string) => req<C.ModuloDetalhe>('GET', `/modulos/${enc(id)}`),
    concluir: (id: string) => req<C.ModuloDetalhe>('POST', `/modulos/${enc(id)}/concluir`),
  },

  entregas: {
    porAtribuicao: (atribuicaoId: string) => req<C.Entrega>('GET', `/entregas/por-atribuicao/${enc(atribuicaoId)}`),
    obter: (id: string) => req<C.Entrega>('GET', `/entregas/${enc(id)}`),
    salvarEspecificacao: (id: string, e: C.Especificacao) => req<C.Entrega>('PUT', `/entregas/${enc(id)}/especificacao`, e),
    enviarEspecificacao: (id: string) => req<C.Entrega>('POST', `/entregas/${enc(id)}/especificacao/enviar`),
    salvarAgente: (id: string, a: { nome: string; blocos: C.Bloco[] }) => req<C.Entrega>('PUT', `/entregas/${enc(id)}/agente`, a),
    validarAgente: (id: string) => req<C.ValidacaoAgente>('GET', `/entregas/${enc(id)}/agente/validar`),
    executar: (id: string, e: C.ExecutarEntrada) => req<{ execucao: C.Execucao; uso: C.UsoIA }>('POST', `/entregas/${enc(id)}/executar`, e),
    execucao: (id: string, execucaoId: string) => req<C.Execucao>('GET', `/entregas/${enc(id)}/execucoes/${enc(execucaoId)}`),
    banca: (id: string) => req<{ banca: C.ResultadoBanca; uso: C.UsoIA; entrega: C.Entrega }>('POST', `/entregas/${enc(id)}/banca`),
    tutor: (id: string, etapa?: C.EtapaDesafio) => req<C.TutorEstado>('GET', `/entregas/${enc(id)}/tutor${etapa ? `?etapa=${enc(etapa)}` : ''}`),
    perguntarTutor: (id: string, e: C.TutorEntrada) => req<{ estado: C.TutorEstado; uso: C.UsoIA }>('POST', `/entregas/${enc(id)}/tutor`, e),
    salvarDiario: (id: string, d: C.RegistroDiario[]) => req<C.Entrega>('PUT', `/entregas/${enc(id)}/diario`, d),
    finalizar: (id: string) => req<C.Entrega>('POST', `/entregas/${enc(id)}/finalizar`),
  },

  turmas: {
    listar: () => req<C.TurmaResumo[]>('GET', '/turmas'),
    criar: (e: C.NovaTurmaEntrada) => req<C.TurmaResumo>('POST', '/turmas', e),
    painel: (id: string) => req<C.PainelTurma>('GET', `/turmas/${enc(id)}/painel`),
    cota: (id: string) => req<C.CotaTurma>('GET', `/turmas/${enc(id)}/cota`),
    salvarCota: (id: string, e: C.CotaEntrada) => req<C.CotaTurma>('PUT', `/turmas/${enc(id)}/cota`, e),
    painelDaAtribuicao: (id: string, atribuicaoId: string) => req<C.PainelTurma>('GET', `/turmas/${enc(id)}/painel?atribuicaoId=${enc(atribuicaoId)}`),
    entrar: (codigo: string) => req<C.EntrarTurmaResposta>('POST', '/turmas/entrar', { codigo } satisfies C.EntrarTurmaEntrada),
  },
  desafios: { listar: () => req<C.DesafioCatalogo[]>('GET', '/desafios') },
  atribuicoes: {
    listar: (turmaId?: string) => req<C.AtribuicaoResumo[]>('GET', `/atribuicoes${turmaId ? `?turmaId=${enc(turmaId)}` : ''}`),
    criar: (e: C.NovaAtribuicaoEntrada) => req<C.AtribuicaoResumo>('POST', '/atribuicoes', e),
  },
};
