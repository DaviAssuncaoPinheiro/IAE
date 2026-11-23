import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Dice5, SlashCircle01, ArrowNarrowRight, User01, CpuChip01, XCircle } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { Toggle } from '@/components/base/toggle/toggle';
import { Slider } from '@/components/base/slider/slider';
import { CATEGORIAS, PRIORIDADES } from '@/data/missao';
import type { Atividade as TipoAtividade } from '@/data/aulas';
import { cx } from '@/utils/cx';

/** Atividades interativas das aulas. Visual: superfícies suaves do Untitled UI, sem bordas duras. */
export function Atividade({ tipo, aoConcluir }: { tipo: TipoAtividade; aoConcluir?: () => void }) {
  const fim = aoConcluir ?? (() => undefined);
  switch (tipo) {
    case 'tokens':
      return <Tokens aoConcluir={fim} />;
    case 'temperatura':
      return <Temperatura aoConcluir={fim} />;
    case 'montador':
      return <Montador aoConcluir={fim} />;
    case 'cacaErros':
      return <CacaErros aoConcluir={fim} />;
    case 'dadosPessoais':
      return <DadosPessoais aoConcluir={fim} />;
    case 'quemDecide':
      return <QuemDecide aoConcluir={fim} />;
  }
}

function useUmaVez(cond: boolean, fn: () => void) {
  const feito = useRef(false);
  useEffect(() => {
    if (cond && !feito.current) {
      feito.current = true;
      fn();
    }
  }, [cond, fn]);
}

const fmt1 = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/* ---------- Aula 1 · tokens ---------- */

/** Aproximação didática de um tokenizador: palavras curtas viram 1 token, longas são quebradas. */
export function tokenizar(texto: string): string[] {
  const pedacos = texto.match(/\s*[\p{L}\p{N}]+|\s*[^\s\p{L}\p{N}]/gu) ?? [];
  const tokens: string[] = [];
  for (const p of pedacos) {
    const palavra = p.trimStart();
    const espaco = p.slice(0, p.length - palavra.length);
    if (palavra.length <= 6) {
      tokens.push(p);
      continue;
    }
    let resto = palavra;
    let primeiro = true;
    while (resto.length > 0) {
      const n = resto.length <= 6 ? resto.length : 4;
      tokens.push((primeiro ? espaco : '') + resto.slice(0, n));
      resto = resto.slice(n);
      primeiro = false;
    }
  }
  return tokens;
}

const coresToken = ['bg-brand-secondary', 'bg-blue-100 dark:bg-blue-900', 'bg-green-100 dark:bg-green-900', 'bg-yellow-100 dark:bg-yellow-900'];
const exemplosToken = ['A IA não consulta a resposta, ela prevê a próxima palavra.', 'The model predicts the next token.', 'Paralelepípedo inconstitucional!'];

function Tokens({ aoConcluir }: { aoConcluir: () => void }) {
  const [texto, setTexto] = useState(exemplosToken[0]);
  const tokens = useMemo(() => tokenizar(texto), [texto]);
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  useUmaVez(texto !== exemplosToken[0], aoConcluir);

  return (
    <div className="flex flex-col gap-4">
      <label className="sr-only" htmlFor="tokens-texto">Texto para quebrar em tokens</label>
      <textarea
        id="tokens-texto"
        value={texto}
        onChange={(e) => setTexto(e.target.value.slice(0, 240))}
        rows={2}
        className="w-full resize-none rounded-xl bg-primary px-3.5 py-3 text-md text-primary shadow-xs ring-1 ring-primary outline-none ring-inset focus:ring-2 focus:ring-brand"
      />
      <div className="flex flex-wrap gap-2">
        {exemplosToken.slice(1).map((e) => (
          <Button key={e} color="secondary" size="sm" onPress={() => setTexto(e)}>{e}</Button>
        ))}
      </div>
      <p className="flex flex-wrap gap-y-2 rounded-2xl bg-secondary p-4 font-mono text-sm leading-7 text-primary" aria-live="polite">
        {tokens.map((t, i) => (
          <span key={i} className={cx('mr-0.5 whitespace-pre rounded-md px-1 py-1', coresToken[i % coresToken.length])}>{t}</span>
        ))}
      </p>
      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ['Palavras', String(palavras)],
          ['Tokens', String(tokens.length)],
          ['Por palavra', palavras ? fmt1(tokens.length / palavras) : '0'],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-primary px-3 py-3 ring-1 ring-secondary">
            <dt className="text-sm text-tertiary">{k}</dt>
            <dd className="text-display-xs font-bold text-primary">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-md text-tertiary">Palavras longas e incomuns viram vários tokens. Texto em português costuma gastar mais tokens que em inglês.</p>
    </div>
  );
}

/* ---------- Aula 1 · temperatura ---------- */

const opcoesTemp = [
  { t: 'crítica', p: 0.62 },
  { t: 'alta', p: 0.25 },
  { t: 'urgente', p: 0.08 },
  { t: 'média', p: 0.04 },
  { t: 'urgentíssima', p: 0.01 },
];

export function distribuicao(temp: number) {
  if (temp <= 0.02) return opcoesTemp.map((o, i) => ({ ...o, q: i === 0 ? 1 : 0 }));
  const T = temp * 1.8;
  const pesos = opcoesTemp.map((o) => Math.pow(o.p, 1 / T));
  const soma = pesos.reduce((a, b) => a + b, 0);
  return opcoesTemp.map((o, i) => ({ ...o, q: pesos[i] / soma }));
}

const foraDaLista = (t: string) => t === 'urgente' || t === 'urgentíssima';

function Temperatura({ aoConcluir }: { aoConcluir: () => void }) {
  const [temp, setTemp] = useState(0.1);
  const [geradas, setGeradas] = useState<string[]>([]);
  const [rodadas, setRodadas] = useState<number[]>([]);
  const dist = useMemo(() => distribuicao(temp), [temp]);
  const variou = new Set(geradas).size;
  const fezOsDois = rodadas.some((r) => r >= 0.6) && rodadas.some((r) => r <= 0.3);
  useUmaVez(fezOsDois, aoConcluir);

  const gerar = () => {
    setGeradas(
      Array.from({ length: 10 }, () => {
        let r = Math.random();
        for (const o of dist) if ((r -= o.q) <= 0) return o.t;
        return dist[0].t;
      }),
    );
    setRodadas((r) => [...r, temp]);
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-2xl bg-secondary p-4 text-md text-primary">
        O sistema de vendas caiu para todas as lojas. A prioridade é <span className="rounded-md bg-brand-secondary px-2 py-0.5 font-semibold text-brand-secondary">____</span>
      </p>
      <div className="px-1">
        <div className="mb-3 flex items-center justify-between text-md">
          <span className="font-semibold text-primary">Temperatura</span>
          <span className="rounded-lg bg-secondary px-2 py-0.5 font-semibold tabular-nums text-secondary">{fmt1(temp)}</span>
        </div>
        <Slider aria-label="Temperatura" minValue={0} maxValue={1} step={0.1} value={temp} onChange={(v) => setTemp(Array.isArray(v) ? v[0] : v)} />
        <div className="mt-2 flex justify-between text-sm text-tertiary"><span>previsível</span><span>criativa</span></div>
      </div>
      <ul className="flex flex-col gap-2">
        {dist.map((o) => (
          <li key={o.t} className="grid grid-cols-[110px_minmax(0,1fr)_44px] items-center gap-3 text-sm">
            <span className={cx('font-medium', foraDaLista(o.t) ? 'text-error-primary' : 'text-secondary')}>{o.t}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-quaternary">
              <motion.span className={cx('block h-full rounded-full', foraDaLista(o.t) ? 'bg-error-solid' : 'bg-brand-solid')} animate={{ width: `${o.q * 100}%` }} transition={{ type: 'spring', stiffness: 140, damping: 22 }} />
            </span>
            <span className="text-right tabular-nums text-tertiary">{Math.round(o.q * 100)}%</span>
          </li>
        ))}
      </ul>
      <div>
        <Button color="secondary" size="md" iconLeading={Dice5} onPress={gerar}>Gerar 10 respostas</Button>
      </div>
      {geradas.length > 0 && (
        <div aria-live="polite" className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {geradas.map((g, i) => (
              <Badge key={`${rodadas.length}-${i}`} type="pill-color" size="md" color={g === 'crítica' ? 'success' : foraDaLista(g) ? 'error' : 'warning'}>{g}</Badge>
            ))}
          </div>
          <p className="text-md text-tertiary">
            {variou === 1 ? 'Todas iguais: com temperatura baixa, o modelo escolhe quase sempre a opção mais provável.' : `${variou} respostas diferentes para a mesma pergunta. Algumas nem existem no seu sistema.`}
            {!fezOsDois && ' Agora gere de novo com a temperatura no outro extremo.'}
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- Aula 2 · montador de prompt ---------- */

type Parte = 'papel' | 'tarefa' | 'regras' | 'formato' | 'exemplos';
const partes: { k: Parte; titulo: string; texto: string }[] = [
  { k: 'papel', titulo: 'Papel', texto: 'Você é o assistente de triagem da HelpDesk Nordeste. Não converse com o cliente.' },
  { k: 'tarefa', titulo: 'Tarefa', texto: 'Classifique o chamado em categoria e prioridade.' },
  { k: 'regras', titulo: 'Regras', texto: 'Use só as categorias e prioridades da lista combinada.' },
  { k: 'formato', titulo: 'Formato', texto: 'Responda SOMENTE com JSON: {"categoria", "prioridade"}.' },
  { k: 'exemplos', titulo: 'Exemplos', texto: '"Trava ao abrir relatório" → técnico, alta.' },
];

export function respostaMontador(on: Record<Parte, boolean>) {
  if (!on.tarefa) {
    if (on.formato) return { saida: '{"resposta": "Tente reinstalar o aplicativo."}', status: 'Sem tarefa, o modelo não sabe o que entregar.', nivel: 1 };
    return { saida: 'Que chato! Já tentou desinstalar e instalar de novo? Às vezes resolve.', status: 'Conversou com o cliente em vez de classificar.', nivel: 0 };
  }
  const [cat, pri] = on.exemplos ? ['técnico', 'alta'] : on.regras ? ['acesso', 'alta'] : ['problema no app', 'importante'];
  if (!on.formato) return { saida: `${on.papel ? '' : 'Olá! Entendi seu problema. '}Esse chamado é da categoria ${cat}, com prioridade ${pri}.`, status: 'Texto livre: um sistema não consegue ler isso.', nivel: 1 };
  const json = `{"categoria": "${cat}", "prioridade": "${pri}"}`;
  if (!on.papel) return { saida: `Claro! Aqui está a classificação:\n${json}`, status: 'Texto antes do JSON: a leitura automática quebra.', nivel: 2 };
  if (!on.regras && !on.exemplos) return { saida: json, status: 'JSON certo, mas com valores inventados.', nivel: 3 };
  if (!on.exemplos) return { saida: json, status: 'Valores válidos, mas a categoria está errada: falha do app não é "acesso".', nivel: 4 };
  return { saida: json, status: 'Perfeito: formato, valores e categoria certos.', nivel: 5 };
}

function Montador({ aoConcluir }: { aoConcluir: () => void }) {
  const [on, setOn] = useState<Record<Parte, boolean>>({ papel: false, tarefa: false, regras: false, formato: false, exemplos: false });
  const r = respostaMontador(on);
  useUmaVez(r.nivel === 5, aoConcluir);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <ul className="flex flex-col gap-2">
        {partes.map((p) => (
          <li key={p.k} className={cx('rounded-2xl px-4 py-3 ring-1 transition', on[p.k] ? 'bg-brand-primary ring-transparent' : 'bg-primary ring-secondary')}>
            <Toggle size="sm" className="w-full" isSelected={on[p.k]} onChange={(v) => setOn((o) => ({ ...o, [p.k]: v }))} label={p.titulo} hint={p.texto} />
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <div className="rounded-2xl bg-secondary p-4">
          <p className="text-sm font-semibold text-tertiary">Chamado</p>
          <p className="mt-1 text-md text-primary">O aplicativo fecha sozinho quando eu tento entrar na minha conta.</p>
        </div>
        <div className="min-h-28 rounded-2xl bg-code-bg p-4">
          <p className="text-sm font-semibold text-code-muted">Resposta do modelo</p>
          <motion.pre key={r.saida} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 whitespace-pre-wrap font-mono text-[13px] leading-6 text-code-text">{r.saida}</motion.pre>
        </div>
        <div className={cx('rounded-2xl p-4', r.nivel === 5 ? 'bg-success-primary' : 'bg-warning-primary')}>
          <div className="mb-2 flex gap-1" aria-hidden>
            {[1, 2, 3, 4, 5].map((n) => <span key={n} className={cx('h-1.5 flex-1 rounded-full', n <= r.nivel ? (r.nivel === 5 ? 'bg-success-solid' : 'bg-warning-solid') : 'bg-quaternary')} />)}
          </div>
          <p className={cx('text-md font-semibold', r.nivel === 5 ? 'text-success-primary' : 'text-warning-primary')} role="status">{r.status}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Aula 3 · caça aos erros ---------- */

const saidasCaca = [
  { bruto: '{"categoria": "acesso", "prioridade": "alta", "confianca": 0.93}', passa: true, porque: 'JSON válido, valores da lista.' },
  { bruto: '{"categoria": "técnico", "prioridade": "urgentíssima", "confianca": 0.97}', passa: false, porque: '"urgentíssima" não está na lista. Confiança alta não muda isso.' },
  { bruto: 'Claro! Segue: {"categoria": "financeiro", "prioridade": "média"}', passa: false, porque: 'Texto antes do JSON: a leitura automática falha.' },
  { bruto: '{"categoria": "comercial", "confianca": 0.88}', passa: false, porque: 'Falta o campo "prioridade".' },
  { bruto: '{"categoria": "Técnico", "prioridade": "alta", "confianca": 0.8}', passa: false, porque: '"Técnico" com maiúscula é diferente de "técnico" para um programa.' },
  { bruto: '{"categoria": "outros", "prioridade": "baixa", "confianca": 0.84}', passa: true, porque: 'Tudo dentro do contrato.' },
];

function CacaErros({ aoConcluir }: { aoConcluir: () => void }) {
  const [escolhas, setEscolhas] = useState<Record<number, boolean>>({});
  const [conferido, setConferido] = useState(false);
  const acertos = saidasCaca.filter((s, i) => escolhas[i] === s.passa).length;
  useUmaVez(conferido, aoConcluir);

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary">
        <span className="font-semibold text-primary">Valores aceitos.</span> Categoria: {CATEGORIAS.join(', ')}. Prioridade: {PRIORIDADES.join(', ')}.
      </p>
      <ul className="flex flex-col gap-2.5">
        {saidasCaca.map((s, i) => {
          const escolha = escolhas[i];
          const certo = escolha === s.passa;
          return (
            <li key={i} className={cx('rounded-2xl p-4 ring-1', conferido ? (certo ? 'bg-success-primary ring-transparent' : 'bg-error-primary ring-transparent') : 'bg-primary ring-secondary')}>
              <code className="block break-all font-mono text-[13px] text-primary">{s.bruto}</code>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {[
                  { v: true, t: 'Deixa passar', I: ArrowNarrowRight },
                  { v: false, t: 'Barra', I: SlashCircle01 },
                ].map(({ v, t, I }) => (
                  <button
                    key={t}
                    type="button"
                    disabled={conferido}
                    aria-pressed={escolha === v}
                    onClick={() => setEscolhas((e) => ({ ...e, [i]: v }))}
                    className={cx(
                      'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition outline-focus-ring focus-visible:outline-2',
                      escolha === v ? 'bg-brand-solid text-white ring-transparent' : 'bg-primary text-secondary ring-primary hover:bg-primary_hover',
                    )}
                  >
                    <I className="size-4" aria-hidden /> {t}
                  </button>
                ))}
                {conferido && (
                  <span className={cx('flex items-center gap-1.5 text-sm font-medium', certo ? 'text-success-primary' : 'text-error-primary')}>
                    {certo ? <CheckCircle className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />} {s.porque}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!conferido ? (
        <div><Button size="md" isDisabled={Object.keys(escolhas).length < saidasCaca.length} onPress={() => setConferido(true)}>Conferir</Button></div>
      ) : (
        <p className="text-md font-semibold text-primary" role="status">
          Você acertou {acertos} de {saidasCaca.length}. <span className="font-normal text-tertiary">{acertos === saidasCaca.length ? 'Olho de validador.' : 'São justamente os detalhes pequenos que quebram sistemas.'}</span>
        </p>
      )}
    </div>
  );
}

/* ---------- Aula 4 · dados pessoais ---------- */

const segmentos: { t: string; pii?: string }[] = [
  { t: 'Oi, aqui é a' },
  { t: 'Mariana Souza', pii: '[NOME]' },
  { t: '. Meu CPF é' },
  { t: '123.456.789-00', pii: '[CPF]' },
  { t: 'e não consigo pagar o boleto de outubro. Pode me ligar no' },
  { t: '(71) 98888-7777', pii: '[TELEFONE]' },
  { t: 'ou escrever para' },
  { t: 'mari.souza@email.com', pii: '[EMAIL]' },
  { t: '.' },
];

function DadosPessoais({ aoConcluir }: { aoConcluir: () => void }) {
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [aviso, setAviso] = useState<string | null>(null);
  const total = segmentos.filter((s) => s.pii).length;
  const achou = marcados.size === total;
  useUmaVez(achou, aoConcluir);
  const clicar = (palavra: string, pii?: string) => {
    if (pii) {
      setMarcados((m) => new Set(m).add(palavra));
      setAviso(null);
    } else setAviso(`"${palavra}" não identifica ninguém.`);
  };
  const palavra = 'rounded-md px-0.5 outline-focus-ring transition hover:bg-primary_hover focus-visible:outline-2';

  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-2xl bg-primary p-5 text-lg leading-10 text-primary ring-1 ring-secondary">
        {segmentos.map((s, i) =>
          s.pii ? (
            <button key={i} type="button" onClick={() => clicar(s.t, s.pii)} className={cx(palavra, 'mx-0.5', marcados.has(s.t) && 'bg-brand-secondary text-brand-secondary line-through decoration-2 hover:bg-brand-secondary')}>{s.t}</button>
          ) : (
            s.t.split(' ').map((w, j) => (w ? <button key={`${i}-${j}`} type="button" onClick={() => clicar(w.replace(/[.,]/g, ''))} className={cx(palavra, 'mx-[1px]')}>{w}</button> : null))
          ),
        )}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-2 text-md" aria-live="polite">
        <span className="font-semibold text-primary">Encontrados: {marcados.size} de {total}</span>
        {aviso && <span className="text-tertiary">{aviso}</span>}
      </div>
      {achou && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-success-primary p-5">
          <p className="text-sm font-semibold text-success-primary">O que o modelo recebe depois de mascarar</p>
          <p className="mt-1 font-mono text-sm text-primary">{segmentos.map((s) => s.pii ?? s.t).join(' ').replace(/ \./g, '.')}</p>
          <p className="mt-3 text-md text-secondary">A classificação continua possível, e nenhum dado pessoal saiu da empresa. CPF, telefone e e-mail têm formato fixo e são fáceis de mascarar automaticamente. <strong className="font-semibold text-primary">Nomes não</strong>: pedem técnicas mais avançadas.</p>
        </motion.div>
      )}
    </div>
  );
}

/* ---------- Aula 4 · quem decide ---------- */

const situacoes = [
  { t: 'Classificar "Esqueci minha senha" com confiança 0,95.', certo: 'ia', porque: 'Caso claro, baixo risco e confiança alta. A IA resolve e libera a equipe.' },
  { t: 'Negar um reembolso de R$ 2.000 a um cliente.', certo: 'pessoa', porque: 'Impacto alto e direto no cliente. A IA pode sugerir, uma pessoa decide.' },
  { t: 'Classificar "aaaa ??? nao funciona nd" com confiança 0,22.', certo: 'pessoa', porque: 'Confiança baixa é o próprio modelo dizendo que está chutando.' },
  { t: 'Sugerir 3 títulos para um texto interno.', certo: 'ia', porque: 'Baixo risco, e uma pessoa vai ler antes de usar de qualquer jeito.' },
] as const;

function QuemDecide({ aoConcluir }: { aoConcluir: () => void }) {
  const [resp, setResp] = useState<Record<number, 'ia' | 'pessoa'>>({});
  useUmaVez(Object.keys(resp).length === situacoes.length, aoConcluir);
  return (
    <ul className="flex flex-col gap-2.5">
      {situacoes.map((s, i) => {
        const r = resp[i];
        const certo = r === s.certo;
        return (
          <li key={i} className={cx('rounded-2xl p-4 ring-1', r ? (certo ? 'bg-success-primary ring-transparent' : 'bg-warning-primary ring-transparent') : 'bg-primary ring-secondary')}>
            <p className="text-md font-semibold text-primary">{s.t}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { v: 'ia' as const, t: 'IA decide sozinha', I: CpuChip01 },
                { v: 'pessoa' as const, t: 'Pessoa revisa', I: User01 },
              ].map(({ v, t, I }) => (
                <button
                  key={v}
                  type="button"
                  disabled={!!r}
                  aria-pressed={r === v}
                  onClick={() => setResp((x) => ({ ...x, [i]: v }))}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition outline-focus-ring focus-visible:outline-2',
                    r === v ? 'bg-brand-solid text-white ring-transparent' : 'bg-primary text-secondary ring-primary hover:bg-primary_hover disabled:opacity-60',
                  )}
                >
                  <I className="size-4" aria-hidden /> {t}
                </button>
              ))}
            </div>
            {r && <p className="mt-2 text-md text-secondary">{certo ? '' : 'Repense: '}{s.porque}</p>}
          </li>
        );
      })}
    </ul>
  );
}
