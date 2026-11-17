import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Calendar, CheckCircle, UsersPlus } from '@untitledui/icons';
import type { InicioEstudante as DadosInicio } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { ProgressBar, ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { Accordion, Card, PageHeader } from '@/components/app/ui';
import { CenaBoasVindas, CenaVazia } from '@/components/app/illustrations';
import { ROTULO_STATUS, dataCurta, prazoRelativo, progressoPorStatus } from '@/components/desafio/textos';
import { api, ApiErro } from '@/lib/api';
import { ETAPAS } from '@/lib/entrega';
import { fmt, useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

type Atribuicao = DadosInicio['atribuicoes'][number];

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

function hojeExtenso() {
  const s = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function textoDesafio(a: Atribuicao) {
  const { proxima } = progressoPorStatus(a.status);
  const titulo = ETAPAS.find((e) => e.slug === proxima)!.rotulo;
  if (a.status !== 'finalizada' && new Date(a.prazo).getTime() < Date.now()) {
    return { texto: 'O prazo terminou. O desafio fica aberto só para consulta.', cta: 'Ver desafio', etapa: 'problema' as const };
  }
  switch (a.status) {
    case 'nao_iniciada': return { texto: 'Comece lendo o problema da empresa.', cta: 'Começar desafio', etapa: proxima };
    case 'finalizada': return { texto: 'Entregue. O professor da turma já pode ver seu agente, suas notas e seu diário.', cta: 'Ver entrega', etapa: proxima };
    case 'avaliada': return { texto: 'A banca terminou. Falta registrar o diário de decisões.', cta: 'Abrir diário', etapa: proxima };
    default: return { texto: `Próximo passo: ${titulo}.`, cta: 'Continuar desafio', etapa: proxima };
  }
}

function CartaoDesafio({ a, principal }: { a: Atribuicao; principal: boolean }) {
  const prazo = prazoRelativo(a.prazo);
  const { feitas } = progressoPorStatus(a.status);
  const t = textoDesafio(a);
  return (
    <Card as="section" aria-labelledby={`desafio-${a.id}`} className="flex flex-col p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-tertiary">Seu desafio · {a.turmaNome}</p>
          <h2 id={`desafio-${a.id}`} className="mt-1 text-lg font-bold text-primary">{a.desafioTitulo}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge type="pill-color" color={a.status === 'finalizada' ? 'success' : a.status === 'nao_iniciada' ? 'gray' : 'brand'} size="md">{ROTULO_STATUS[a.status]}</Badge>
          {a.status !== 'finalizada' && <BadgeWithIcon type="pill-color" color={prazo.cor} size="md" iconLeading={Calendar}>{prazo.texto}</BadgeWithIcon>}
        </div>
      </div>
      <p className="mt-2 text-md text-tertiary">{t.texto} Prazo: {dataCurta(a.prazo)}.</p>
      <ol className="mt-6 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-6" aria-label={`Etapas concluídas: ${feitas} de 6`}>
        {ETAPAS.map((e, i) => (
          <li key={e.slug} className="min-w-0">
            <span className={cx('block h-2 rounded-full', i < feitas ? 'bg-brand-solid' : 'bg-quaternary')} />
            <span className={cx('mt-2 block truncate text-sm', i < feitas ? 'font-semibold text-primary' : i === feitas ? 'font-semibold text-brand-secondary' : 'text-tertiary')}>{e.rotulo}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6">
        <Button href={`#/estudante/desafio/${a.id}/${t.etapa}`} color={principal ? 'primary' : 'secondary'} size="lg" iconTrailing={ArrowRight}>{t.cta}</Button>
      </div>
    </Card>
  );
}

function CartaoUso({ uso }: { uso: DadosInicio['uso'] }) {
  const fracao = uso.limiteEstudante > 0 ? Math.min(1, uso.usadoEstudante / uso.limiteEstudante) : 0;
  const alto = fracao >= uso.alerta;
  return (
    <Card as="section" aria-labelledby="uso-h" className="flex flex-col p-6">
      <p className="text-sm font-semibold text-tertiary">Uso da IA este mês</p>
      <h2 id="uso-h" className="mt-1 text-lg font-bold text-primary">{Math.round(fracao * 100)}% do seu limite</h2>
      <ProgressBarBase value={fracao * 100} className="mt-5" />
      <p className={cx('mt-4 text-md', alto ? 'font-medium text-warning-primary' : 'text-tertiary')}>
        {fracao >= 1
          ? 'Seu limite acabou. Fale com a monitora ou o professor.'
          : alto
            ? 'Você está perto do limite. Antes de rodar a banca, confira o agente com uma execução só.'
            : `Foram ${fmt(uso.usadoEstudante)} de ${fmt(uso.limiteEstudante)} tokens. O tutor, a execução e a banca usam esse limite.`}
      </p>
    </Card>
  );
}

function CartaoEntrarTurma({ onEntrou }: { onEntrou: () => void }) {
  const { aviso } = useSessao();
  const [codigo, setCodigo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    if (!codigo.trim()) { setErro('Digite o código que o professor passou.'); return; }
    setEnviando(true);
    setErro('');
    try {
      const r = await api.turmas.entrar(codigo.trim());
      setCodigo('');
      aviso(`Você entrou na turma ${r.turmaNome}.`);
      onEntrou();
    } catch (err) {
      setErro(err instanceof ApiErro ? err.message : 'Não foi possível entrar na turma.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Card as="section" aria-labelledby="entrar-turma-h" className="p-6">
      <h2 id="entrar-turma-h" className="text-md font-bold text-primary">Entrar em outra turma</h2>
      <p className="mt-1 text-sm text-tertiary">Use o código de convite que o professor passou. Os desafios da turma aparecem aqui.</p>
      <form onSubmit={entrar} noValidate className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        <Input
          label="Código de convite"
          placeholder="Ex.: ABC-1234"
          value={codigo}
          onChange={(v) => { setCodigo(v.toUpperCase()); setErro(''); }}
          isInvalid={!!erro}
          hint={erro || undefined}
          className="sm:max-w-60"
          autoComplete="off"
        />
        <Button type="submit" color="secondary" size="md" iconLeading={UsersPlus} isLoading={enviando} showTextWhileLoading className="sm:mt-6">Entrar na turma</Button>
      </form>
    </Card>
  );
}

export default function InicioEstudante() {
  const { usuario, setUso } = useSessao();
  const [dados, setDados] = useState<DadosInicio | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let vivo = true;
    api.estudante.inicio()
      .then((d) => { if (!vivo) return; setDados(d); setUso(d.uso); })
      .catch((e) => { if (vivo) setErro(e instanceof ApiErro ? e.message : 'Não foi possível carregar o início.'); });
    return () => { vivo = false; };
  }, [setUso, recarga]);

  const primeiroNome = (dados?.usuario.nome ?? usuario?.nome ?? '').split(' ')[0];

  if (erro) {
    return (
      <Card className="flex flex-col items-center p-10 text-center">
        <CenaVazia className="w-40" />
        <p className="mt-4 text-lg font-bold text-primary">Não deu para abrir o início</p>
        <p className="mt-1 text-md text-tertiary">{erro}</p>
        <Button className="mt-5" color="secondary" size="lg" onPress={() => window.location.reload()}>Tentar de novo</Button>
      </Card>
    );
  }
  if (!dados) {
    return (
      <div className="flex flex-col gap-8" role="status" aria-label="Carregando">
        <div className="h-20 w-2/3 animate-pulse rounded-2xl bg-primary" />
        <div className="h-64 animate-pulse rounded-[20px] bg-primary" />
        <div className="h-48 animate-pulse rounded-[20px] bg-primary" />
      </div>
    );
  }

  const m = dados.moduloAtual;
  const trilhaDoModulo = m ? dados.trilhas.find((t) => t.titulo === m.trilha) : undefined;
  const [primeira, ...outras] = dados.atribuicoes;
  // Uma ação laranja por tela: o módulo, se ainda não foi concluído; senão, o desafio.
  const moduloEhPrincipal = !!m && !m.concluido;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow={hojeExtenso()} title={`${saudacao()}, ${primeiroNome}`} description="Uma sessão curta hoje já deixa sua trilha em dia." />

      {m && (
        <Card as="section" aria-labelledby="continuar-h" className="grid overflow-hidden md:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col p-6 md:p-8">
            <p className="text-sm font-semibold text-brand-secondary">{m.concluido ? 'Módulo concluído' : 'Continue de onde parou'}</p>
            <h2 id="continuar-h" className="mt-2 text-display-xs font-bold text-primary">{m.titulo}</h2>
            <p className="mt-2 text-md text-tertiary">{m.trilha} · cerca de {m.duracaoMin} minutos</p>
            {trilhaDoModulo && (
              <div className="mt-6 max-w-sm">
                <ProgressBar value={trilhaDoModulo.modulosConcluidos} max={trilhaDoModulo.modulosTotal} labelPosition="right" valueFormatter={(v) => `${v} de ${trilhaDoModulo.modulosTotal} módulos`} />
              </div>
            )}
            <div className="mt-8">
              <Button href={`#/estudante/modulo/${m.id}`} color={moduloEhPrincipal ? 'primary' : 'secondary'} size={moduloEhPrincipal ? 'xl' : 'lg'} iconTrailing={m.concluido ? undefined : ArrowRight} iconLeading={m.concluido ? CheckCircle : undefined}>
                {m.concluido ? 'Rever módulo' : 'Continuar módulo'}
              </Button>
            </div>
          </div>
          <div className="hidden items-end bg-brand-primary px-6 pt-8 md:flex">
            <CenaBoasVindas />
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        {primeira ? (
          <CartaoDesafio a={primeira} principal={!moduloEhPrincipal} />
        ) : (
          <Card as="section" className="flex flex-col items-center justify-center p-6 text-center">
            <CenaVazia className="w-32" />
            <p className="mt-3 text-md font-semibold text-primary">Nenhum desafio atribuído ainda</p>
            <p className="mt-1 text-sm text-tertiary">Quando o professor atribuir um desafio, ele aparece aqui.</p>
          </Card>
        )}
        <CartaoUso uso={dados.uso} />
      </div>

      <CartaoEntrarTurma onEntrou={() => setRecarga((n) => n + 1)} />

      <div className="flex flex-col gap-3">
        <Accordion title="Todas as trilhas" meta={`${dados.trilhas.length} trilhas`}>
          <ul className="divide-y divide-border-secondary">
            {dados.trilhas.map((t) => (
              <li key={t.id} className="grid items-center gap-x-6 gap-y-2 py-3.5 md:grid-cols-[minmax(0,1fr)_240px]">
                <p className="text-md font-semibold text-primary">{t.titulo}</p>
                <ProgressBar value={t.modulosConcluidos} max={Math.max(1, t.modulosTotal)} labelPosition="right" valueFormatter={(v) => `${v}/${t.modulosTotal}`} />
              </li>
            ))}
          </ul>
        </Accordion>
        {outras.length > 0 && (
          <Accordion title="Outros desafios" meta={`${outras.length}`}>
            <div className="flex flex-col gap-4">
              {outras.map((a) => <CartaoDesafio key={a.id} a={a} principal={false} />)}
            </div>
          </Accordion>
        )}
      </div>
    </div>
  );
}
