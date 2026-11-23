import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Dices, Ban, ArrowRightLeft, User, Bot, X } from 'lucide-react';
import type { Widget } from '@/conteudo/aulas';
import { CATEGORIAS, PRIORIDADES } from '@/conteudo/missao';
import { Botao, Etiqueta, cx } from './ui';

export function Atividade({ tipo, aoConcluir }: { tipo: Widget; aoConcluir: () => void }) {
  switch (tipo) {
    case 'tokens':
      return <Tokens aoConcluir={aoConcluir} />;
    case 'temperatura':
      return <Temperatura aoConcluir={aoConcluir} />;
    case 'montador':
      return <Montador aoConcluir={aoConcluir} />;
    case 'cacaErros':
      return <CacaErros aoConcluir={aoConcluir} />;
    case 'dadosPessoais':
      return <DadosPessoais aoConcluir={aoConcluir} />;
    case 'quemDecide':
      return <QuemDecide aoConcluir={aoConcluir} />;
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

/* ---------------- Aula 1: tokens ---------------- */

/** Aproximação didática de um tokenizador BPE: palavras curtas viram 1 token, longas são quebradas. */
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

const coresToken = ['bg-verde-claro', 'bg-amarelo-claro', 'bg-coral-claro', 'bg-azul-claro'];

function Tokens({ aoConcluir }: { aoConcluir: () => void }) {
  const exemplos = [
    'A IA não consulta a resposta, ela prevê a próxima palavra.',
    'The model predicts the next token.',
    'Inconstitucionalissimamente, paralelepípedo!',
    'def soma(a, b): return a + b',
  ];
  const [texto, setTexto] = useState(exemplos[0]);
  const tokens = useMemo(() => tokenizar(texto), [texto]);
  const palavras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  useUmaVez(texto !== exemplos[0], aoConcluir);

  return (
    <div className="flex flex-col gap-4">
      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value.slice(0, 300))}
        rows={2}
        aria-label="Texto para quebrar em tokens"
        className="w-full resize-none rounded-xl border-2 border-tinta bg-papel p-3 text-lg outline-none focus:shadow-carimbo-sm"
      />
      <div className="flex flex-wrap gap-2">
        {exemplos.slice(1).map((e) => (
          <button key={e} onClick={() => setTexto(e)} className="rounded-full border-2 border-tinta bg-cartao px-3 py-1 text-xs font-semibold hover:bg-papel-2">
            {e.length > 28 ? e.slice(0, 28) + '…' : e}
          </button>
        ))}
      </div>
      <div className="min-h-16 rounded-xl border-2 border-dashed border-linha bg-cartao p-3 font-mono text-[15px] leading-9" aria-live="polite">
        {tokens.map((t, i) => (
          <span key={i} className={cx('mr-0.5 whitespace-pre rounded-md px-1 py-1', coresToken[i % coresToken.length])}>
            {t}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <Numero rotulo="palavras" valor={palavras} />
        <Numero rotulo="tokens (aprox.)" valor={tokens.length} destaque />
        <Numero rotulo="tokens por palavra" valor={palavras ? (tokens.length / palavras).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : '0'} />
      </div>
      <p className="text-sm text-tinta-2">
        Repare: palavras longas e incomuns viram vários tokens. Texto em português costuma gastar mais tokens que em inglês. É por isso que custo e limite
        de tamanho variam conforme o texto.
      </p>
    </div>
  );
}

function Numero({ rotulo, valor, destaque }: { rotulo: string; valor: number | string; destaque?: boolean }) {
  return (
    <div className={cx('rounded-xl border-2 border-tinta p-3', destaque ? 'bg-amarelo' : 'bg-cartao')}>
      <div className="font-display text-3xl font-extrabold">{valor}</div>
      <div className="text-xs font-semibold text-tinta-2">{rotulo}</div>
    </div>
  );
}

/* ---------------- Aula 1: temperatura ---------------- */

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

function Temperatura({ aoConcluir }: { aoConcluir: () => void }) {
  const [temp, setTemp] = useState(0.2);
  const [geradas, setGeradas] = useState<string[]>([]);
  const [rodadas, setRodadas] = useState<number[]>([]);
  const dist = useMemo(() => distribuicao(temp), [temp]);
  const variou = new Set(geradas).size;
  useUmaVez(rodadas.length >= 2 && rodadas.some((r) => r >= 0.6) && rodadas.some((r) => r <= 0.3), aoConcluir);

  const gerar = () => {
    const saida = Array.from({ length: 10 }, () => {
      let r = Math.random();
      for (const o of dist) {
        if ((r -= o.q) <= 0) return o.t;
      }
      return dist[0].t;
    });
    setGeradas(saida);
    setRodadas((r) => [...r, temp]);
  };

  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-xl bg-papel p-4 font-mono text-[15px]">
        O sistema de vendas caiu para todas as lojas. A prioridade é <span className="rounded bg-amarelo px-1.5 font-bold">____</span>
      </p>
      <div>
        <div className="flex items-center justify-between text-sm font-semibold">
          <label htmlFor="temp">Temperatura</label>
          <span className="rounded-lg border-2 border-tinta bg-cartao px-2 py-0.5 font-mono">{temp.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        </div>
        <input id="temp" type="range" min={0} max={1} step={0.1} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="mt-2 w-full accent-[#0c5b47]" />
        <div className="flex justify-between text-xs text-tinta-3">
          <span>previsível</span>
          <span>criativa</span>
        </div>
      </div>
      <div className="space-y-2">
        {dist.map((o) => (
          <div key={o.t} className="flex items-center gap-3 text-sm">
            <span className={cx('w-28 font-mono', o.t === 'urgentíssima' && 'text-coral')}>{o.t}</span>
            <div className="h-5 flex-1 overflow-hidden rounded-md border-2 border-tinta bg-cartao">
              <motion.div className={cx('h-full', o.t === 'urgentíssima' ? 'bg-coral' : 'bg-verde')} animate={{ width: `${o.q * 100}%` }} transition={{ type: 'spring', stiffness: 140, damping: 20 }} />
            </div>
            <span className="w-12 text-right font-mono text-xs">{Math.round(o.q * 100)}%</span>
          </div>
        ))}
      </div>
      <Botao onClick={gerar} variante="amarelo" className="self-start">
        <Dices className="size-4" aria-hidden /> Gerar 10 respostas
      </Botao>
      {geradas.length > 0 && (
        <div aria-live="polite">
          <div className="flex flex-wrap gap-1.5">
            {geradas.map((g, i) => (
              <motion.span
                key={`${rodadas.length}-${i}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className={cx('rounded-lg border-2 border-tinta px-2 py-1 font-mono text-sm', g === 'crítica' ? 'bg-verde-claro' : g === 'urgentíssima' || g === 'urgente' ? 'bg-coral-claro' : 'bg-amarelo-claro')}
              >
                {g}
              </motion.span>
            ))}
          </div>
          <p className="mt-3 text-sm text-tinta-2">
            {variou === 1
              ? 'Todas iguais: com temperatura baixa, o modelo escolhe quase sempre a opção mais provável.'
              : `${variou} respostas diferentes para a mesma pergunta. Algumas, como "urgente" ou "urgentíssima", nem existem no seu sistema.`}
            {!(rodadas.some((r) => r >= 0.6) && rodadas.some((r) => r <= 0.3)) && ' Agora gere de novo com a temperatura no outro extremo.'}
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------- Aula 2: montador de prompt ---------------- */

type Parte = 'papel' | 'tarefa' | 'regras' | 'formato' | 'exemplos';
const partes: { k: Parte; titulo: string; texto: string }[] = [
  { k: 'papel', titulo: 'Papel', texto: 'Você é o assistente de triagem da HelpDesk Nordeste. Não converse com o cliente.' },
  { k: 'tarefa', titulo: 'Tarefa', texto: 'Classifique o chamado em categoria e prioridade.' },
  { k: 'regras', titulo: 'Regras', texto: `Categorias: ${CATEGORIAS.join(', ')}. Prioridades: ${PRIORIDADES.join(', ')}.` },
  { k: 'formato', titulo: 'Formato', texto: 'Responda SOMENTE com JSON: {"categoria": "...", "prioridade": "..."}' },
  { k: 'exemplos', titulo: 'Exemplos', texto: '"Trava ao abrir relatório" → {"categoria": "técnico", "prioridade": "alta"}' },
];

export function respostaMontador(on: Record<Parte, boolean>) {
  if (!on.tarefa) {
    if (on.formato) return { saida: '{"resposta": "Tente reinstalar o aplicativo."}', status: 'Sem tarefa: o modelo não sabe o que entregar.', nivel: 1 };
    return { saida: 'Que chato! Já tentou desinstalar e instalar de novo? Às vezes resolve. 😊', status: 'Conversou com o cliente em vez de classificar.', nivel: 0 };
  }
  const [cat, pri] = on.exemplos ? ['técnico', 'alta'] : on.regras ? ['acesso', 'alta'] : ['problema no app', 'importante'];
  if (!on.formato) {
    return {
      saida: `${on.papel ? '' : 'Olá! Entendi seu problema. '}Esse chamado é da categoria ${cat}, com prioridade ${pri}.`,
      status: 'Texto livre: um sistema não consegue ler isso.',
      nivel: 1,
    };
  }
  const json = `{"categoria": "${cat}", "prioridade": "${pri}"}`;
  if (!on.papel) return { saida: `Claro! Aqui está a classificação:\n${json}`, status: 'Texto antes do JSON: a leitura automática quebra.', nivel: 2 };
  if (!on.regras && !on.exemplos) return { saida: json, status: 'JSON certo, mas com valores inventados.', nivel: 3 };
  if (!on.exemplos) return { saida: json, status: 'Valores válidos, mas categoria errada: falha do app não é "acesso".', nivel: 4 };
  return { saida: json, status: 'Perfeito: formato, valores e categoria certos.', nivel: 5 };
}

function Montador({ aoConcluir }: { aoConcluir: () => void }) {
  const [on, setOn] = useState<Record<Parte, boolean>>({ papel: false, tarefa: false, regras: false, formato: false, exemplos: false });
  const r = respostaMontador(on);
  useUmaVez(r.nivel === 5, aoConcluir);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        {partes.map((p) => (
          <button
            key={p.k}
            onClick={() => setOn((o) => ({ ...o, [p.k]: !o[p.k] }))}
            aria-pressed={on[p.k]}
            className={cx(
              'rounded-xl border-2 border-tinta p-3 text-left transition-all',
              on[p.k] ? 'bg-verde-claro shadow-carimbo-sm' : 'bg-cartao opacity-70 hover:opacity-100',
            )}
          >
            <span className="flex items-center justify-between">
              <span className="font-display font-bold">{p.titulo}</span>
              <span className={cx('h-5 w-9 rounded-full border-2 border-tinta p-0.5 transition-colors', on[p.k] ? 'bg-verde' : 'bg-papel-2')}>
                <span className={cx('block size-3 rounded-full bg-cartao transition-transform', on[p.k] && 'translate-x-4')} />
              </span>
            </span>
            <span className="mt-1 block font-mono text-xs text-tinta-2">{p.texto}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-papel p-3 text-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-tinta-3">Chamado</span>
          <p className="mt-1">O aplicativo fecha sozinho quando eu tento entrar na minha conta.</p>
        </div>
        <div className="flex-1 rounded-xl border-2 border-tinta bg-tinta p-4 text-papel">
          <span className="text-xs font-bold uppercase tracking-wider text-amarelo">Resposta do modelo</span>
          <motion.pre key={r.saida} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 whitespace-pre-wrap font-mono text-sm">
            {r.saida}
          </motion.pre>
        </div>
        <div className={cx('rounded-xl border-2 border-tinta p-3 text-sm font-semibold', r.nivel === 5 ? 'bg-verde-claro' : 'bg-coral-claro')}>
          <div className="mb-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={cx('h-2 flex-1 rounded-full', n <= r.nivel ? (r.nivel === 5 ? 'bg-verde' : 'bg-amarelo') : 'bg-cartao')} />
            ))}
          </div>
          {r.status}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Aula 3: caça aos erros ---------------- */

const saidasCaca = [
  { bruto: '{"categoria": "acesso", "prioridade": "alta", "confianca": 0.93}', passa: true, porque: 'JSON válido, valores da lista e confiança alta.' },
  { bruto: '{"categoria": "técnico", "prioridade": "urgentíssima", "confianca": 0.97}', passa: false, porque: '"urgentíssima" não está na lista de prioridades. A confiança alta não muda isso.' },
  { bruto: 'Claro! Segue: {"categoria": "financeiro", "prioridade": "média", "confianca": 0.9}', passa: false, porque: 'Tem texto antes do JSON. A leitura automática falha.' },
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
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-papel p-3 font-mono text-xs leading-relaxed">
        <span className="font-sans text-xs font-bold uppercase tracking-wider text-tinta-3">Contrato</span>
        <br />
        categoria: {CATEGORIAS.join(' | ')}
        <br />
        prioridade: {PRIORIDADES.join(' | ')}
      </div>
      {saidasCaca.map((s, i) => {
        const escolha = escolhas[i];
        const certo = escolha === s.passa;
        return (
          <div key={i} className={cx('rounded-xl border-2 border-tinta p-3', conferido ? (certo ? 'bg-verde-claro' : 'bg-coral-claro') : 'bg-cartao')}>
            <code className="block break-all font-mono text-[13px]">{s.bruto}</code>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {[
                { v: true, t: 'Deixa passar', I: ArrowRightLeft },
                { v: false, t: 'Barra', I: Ban },
              ].map(({ v, t, I }) => (
                <button
                  key={t}
                  disabled={conferido}
                  onClick={() => setEscolhas((e) => ({ ...e, [i]: v }))}
                  aria-pressed={escolha === v}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-lg border-2 border-tinta px-3 py-1 text-sm font-semibold',
                    escolha === v ? 'bg-tinta text-papel' : 'bg-cartao hover:bg-papel-2',
                  )}
                >
                  <I className="size-3.5" aria-hidden /> {t}
                </button>
              ))}
              {conferido && (
                <span className="text-sm">
                  {certo ? <Check className="mr-1 inline size-4 text-verde" /> : <X className="mr-1 inline size-4 text-coral" />}
                  {s.porque}
                </span>
              )}
            </div>
          </div>
        );
      })}
      {!conferido ? (
        <Botao onClick={() => setConferido(true)} disabled={Object.keys(escolhas).length < saidasCaca.length} className="self-start">
          Conferir
        </Botao>
      ) : (
        <p className="font-display text-xl font-bold" aria-live="polite">
          Você acertou {acertos} de {saidasCaca.length}.{' '}
          <span className="font-sans text-base font-normal text-tinta-2">
            {acertos === saidasCaca.length ? 'Olho de validador.' : 'Os detalhes pequenos são justamente os que quebram sistemas.'}
          </span>
        </p>
      )}
    </div>
  );
}

/* ---------------- Aula 4: dados pessoais ---------------- */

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

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border-2 border-tinta bg-cartao p-4 text-lg leading-10">
        {segmentos.map((s, i) =>
          s.pii ? (
            <button
              key={i}
              onClick={() => clicar(s.t, s.pii)}
              className={cx('mx-0.5 rounded-md px-1 transition-colors', marcados.has(s.t) ? 'bg-coral text-white line-through' : 'hover:bg-papel-2')}
            >
              {s.t}
            </button>
          ) : (
            s.t.split(' ').map((w, j) =>
              w ? (
                <button key={`${i}-${j}`} onClick={() => clicar(w.replace(/[.,]/g, ''))} className="mx-0.5 rounded-md px-0.5 hover:bg-papel-2">
                  {w}
                </button>
              ) : null,
            )
          ),
        )}
      </div>
      <div className="flex items-center justify-between text-sm" aria-live="polite">
        <span className="font-semibold">
          Encontrados: {marcados.size} de {total}
        </span>
        {aviso && <span className="text-tinta-3">{aviso}</span>}
      </div>
      {achou && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border-2 border-tinta bg-verde-claro p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-verde">O que o modelo recebe depois de mascarar</p>
          <p className="mt-1 font-mono text-sm">{segmentos.map((s) => s.pii ?? s.t).join(' ').replace(/ \./g, '.')}</p>
          <p className="mt-3 text-sm text-tinta-2">
            A classificação continua possível, e nenhum dado pessoal saiu da empresa. Atenção: CPF, telefone e e-mail têm formato fixo e são fáceis de
            mascarar automaticamente. <strong>Nomes não</strong>: exigem técnicas mais avançadas. Na missão, o bloco cobre só os três primeiros.
          </p>
        </motion.div>
      )}
    </div>
  );
}

/* ---------------- Aula 4: quem decide ---------------- */

const situacoes = [
  { t: 'Classificar "Esqueci minha senha" com confiança 0,95.', certo: 'ia', porque: 'Caso claro, baixo risco e confiança alta. A IA resolve e libera a equipe.' },
  { t: 'Negar um reembolso de R$ 2.000 a um cliente.', certo: 'pessoa', porque: 'Impacto alto e direto no cliente. A IA pode sugerir, uma pessoa decide.' },
  { t: 'Classificar "aaaa ??? nao funciona nd" com confiança 0,22.', certo: 'pessoa', porque: 'Confiança baixa é o próprio modelo dizendo que está chutando.' },
  { t: 'Sugerir 3 títulos para um texto interno.', certo: 'ia', porque: 'Baixo risco, e uma pessoa vai ler antes de usar de qualquer jeito.' },
] as const;

function QuemDecide({ aoConcluir }: { aoConcluir: () => void }) {
  const [resp, setResp] = useState<Record<number, 'ia' | 'pessoa'>>({});
  useUmaVez(Object.keys(resp).length === situacoes.length, aoConcluir);
  const acertos = situacoes.filter((s, i) => resp[i] === s.certo).length;

  return (
    <div className="flex flex-col gap-3">
      {situacoes.map((s, i) => {
        const r = resp[i];
        return (
          <div key={i} className={cx('rounded-xl border-2 border-tinta p-4', r ? (r === s.certo ? 'bg-verde-claro' : 'bg-coral-claro') : 'bg-cartao')}>
            <p className="font-medium">{s.t}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { v: 'ia' as const, t: 'IA decide sozinha', I: Bot },
                { v: 'pessoa' as const, t: 'Pessoa revisa', I: User },
              ].map(({ v, t, I }) => (
                <button
                  key={v}
                  disabled={!!r}
                  onClick={() => setResp((x) => ({ ...x, [i]: v }))}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-lg border-2 border-tinta px-3 py-1.5 text-sm font-semibold',
                    r === v ? 'bg-tinta text-papel' : 'bg-cartao hover:bg-papel-2 disabled:opacity-50',
                  )}
                >
                  <I className="size-4" aria-hidden /> {t}
                </button>
              ))}
            </div>
            {r && <p className="mt-2 text-sm text-tinta-2">{s.porque}</p>}
          </div>
        );
      })}
      {Object.keys(resp).length === situacoes.length && (
        <Etiqueta cor={acertos === situacoes.length ? 'verde' : 'amarelo'} className="self-start text-sm">
          {acertos} de {situacoes.length} alinhadas com a boa prática
        </Etiqueta>
      )}
    </div>
  );
}
