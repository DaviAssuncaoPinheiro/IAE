import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, CheckCircle2, Clock, FlaskConical, Lock, ShieldCheck, Sparkles, Trophy, Wrench } from 'lucide-react';
import { aulas } from '@/conteudo/aulas';
import { melhorNota, progressoGeral, useEstado } from '@/lib/estado';
import { BotaoLink, Botao, Cartao, Etiqueta, corAula, cx } from '@/componentes/ui';

function Boasvindas() {
  const { definirNome } = useEstado();
  const [nome, setNome] = useState('');
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (nome.trim().length >= 2) definirNome(nome);
  };

  return (
    <div className="flex flex-col gap-16 pt-6 lg:pt-12">
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Etiqueta cor="amarelo" className="mb-5 border border-tinta">
            <Sparkles className="size-3.5" aria-hidden /> 40 minutos · sem programar
          </Etiqueta>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.2rem)] font-extrabold leading-[1.02] tracking-tight">
            Use IA no trabalho <span className="marca-texto">sem cair nas armadilhas.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-tinta-2">
            4 aulas curtas e uma missão prática. Você monta um assistente de IA <strong className="text-tinta">sem escrever código</strong>, testa com
            casos reais e descobre exatamente onde ele falha, e como consertar.
          </p>
          <form onSubmit={enviar} className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="nome">
              Como quer ser chamado?
            </label>
            <input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Seu primeiro nome"
              maxLength={40}
              autoComplete="given-name"
              className="h-12 w-full min-w-0 rounded-xl border-2 border-tinta bg-cartao px-4 text-base outline-none focus:shadow-carimbo-sm sm:flex-1"
            />
            <Botao type="submit" className="h-12 px-6" disabled={nome.trim().length < 2}>
              Começar <ArrowRight className="size-4" aria-hidden />
            </Botao>
          </form>
          <p className="mt-3 text-xs text-tinta-3">Seu progresso fica salvo só neste navegador. Não pedimos e-mail nem senha.</p>
        </div>
        <PreviaLaboratorio />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icone: Wrench, titulo: 'Monte sem código', texto: 'Cada parte de um prompt e de um sistema com IA vira um bloco que você liga e desliga.' },
          { icone: FlaskConical, titulo: 'Aprenda testando', texto: '8 chamados reais, 7 critérios objetivos. Você vê cada erro acontecer e entende a causa.' },
          { icone: ShieldCheck, titulo: 'Use com responsabilidade', texto: 'Dados pessoais, alucinação e revisão humana fazem parte da nota, não de um rodapé.' },
        ].map(({ icone: Icone, titulo, texto }) => (
          <Cartao key={titulo} className="p-5">
            <Icone className="size-6 text-verde" aria-hidden />
            <h2 className="mt-3 font-display text-lg font-bold">{titulo}</h2>
            <p className="mt-1 text-sm text-tinta-2">{texto}</p>
          </Cartao>
        ))}
      </section>

      <section className="rounded-3xl border-2 border-tinta bg-tinta p-8 text-papel md:p-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-amarelo">Por que isso importa</p>
        <p className="mt-3 max-w-3xl font-display text-2xl font-bold leading-snug md:text-3xl">
          Quase todo curso de IA ensina truques de prompt. Quase nenhum ensina a <span className="text-amarelo">verificar</span> o que a IA entrega antes
          de usar.
        </p>
        <p className="mt-4 max-w-2xl text-papel/80">
          É aí que acontecem os erros caros: valor inventado que quebra um sistema, CPF enviado para fora da empresa, decisão crítica sem ninguém olhar. O
          AgentLab treina esse olhar com prática, não com teoria.
        </p>
      </section>
    </div>
  );
}

function PreviaLaboratorio() {
  const linhas = [
    { id: '#4821', ok: true, t: 'acesso · alta' },
    { id: '#4823', ok: false, t: 'prioridade "urgentíssima"' },
    { id: '#4822', ok: false, t: 'CPF enviado ao modelo' },
    { id: '#4827', ok: true, t: 'revisão humana' },
  ];
  return (
    <div className="relative mx-auto w-full max-w-md" aria-hidden>
      <div className="absolute -right-3 -top-3 h-full w-full rounded-3xl border-2 border-tinta bg-amarelo" />
      <Cartao className="relative p-5 shadow-carimbo">
        <div className="flex flex-wrap gap-2">
          {['Papel', 'Tarefa', 'Formato JSON', 'Valores permitidos', 'Revisão humana'].map((b, i) => (
            <span key={b} className={cx('rounded-lg border-2 border-tinta px-2.5 py-1 text-xs font-bold', i === 3 ? 'bg-cartao text-tinta-3 line-through' : 'bg-verde-claro')}>
              {b}
            </span>
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {linhas.map((l, i) => (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.25 }}
              className="flex items-center gap-3 rounded-xl bg-papel px-3 py-2 font-mono text-[13px]"
            >
              <span className={cx('grid size-5 place-items-center rounded-full text-white', l.ok ? 'bg-verde' : 'bg-coral')}>
                {l.ok ? <Check className="size-3" /> : '!'}
              </span>
              <span className="font-semibold">{l.id}</span>
              <span className="truncate text-tinta-2">{l.t}</span>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-linha pt-3">
          <span className="text-sm font-semibold text-tinta-2">Nota do seu assistente</span>
          <span className="font-display text-3xl font-extrabold text-coral">5,7</span>
        </div>
      </Cartao>
    </div>
  );
}

function Jornada() {
  const { estado } = useEstado();
  const { feitas } = progressoGeral(estado);
  const proxima = aulas.find((a) => !estado.aulas[a.id]?.concluida);
  const m = estado.missao;
  const nota = melhorNota(m);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Olá, {estado.nome}.</h1>
        <p className="mt-2 text-lg text-tinta-2">
          {feitas === 0
            ? 'Sua trilha tem 4 aulas curtas e uma missão. Comece pela primeira.'
            : m.concluida
              ? 'Você concluiu a trilha. Pode refazer a missão para tentar outra configuração.'
              : proxima
                ? `${feitas} de 4 aulas concluídas. Próxima: ${proxima.titulo}.`
                : 'Aulas concluídas. Hora da missão.'}
        </p>
      </div>

      <ol className="relative flex flex-col gap-4 before:absolute before:bottom-8 before:left-[27px] before:top-8 before:w-0.5 before:bg-tinta sm:before:left-[31px]">
        {aulas.map((a) => {
          const p = estado.aulas[a.id];
          const concluida = p?.concluida;
          const andamento = !concluida && (p?.passo ?? 0) > 0;
          const destaque = proxima?.id === a.id;
          const cor = corAula[a.cor];
          return (
            <li key={a.id} className="relative flex items-start gap-4">
              <span
                className={cx(
                  'relative z-10 grid size-14 shrink-0 place-items-center rounded-full border-2 border-tinta font-display text-xl font-extrabold sm:size-16',
                  concluida ? 'bg-tinta text-amarelo' : cor.claro,
                )}
              >
                {concluida ? <Check className="size-6" aria-label="Concluída" /> : a.id}
              </span>
              <Cartao className={cx('flex-1 p-5 transition-shadow', destaque && 'shadow-carimbo')}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cx('text-xs font-bold uppercase tracking-wider', cor.texto)}>Aula {a.id}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-tinta-3">
                    <Clock className="size-3.5" aria-hidden /> {a.minutos} min
                  </span>
                  {concluida && <Etiqueta cor="verde">Concluída</Etiqueta>}
                  {andamento && <Etiqueta cor="amarelo">Em andamento</Etiqueta>}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold">{a.titulo}</h2>
                <p className="text-sm text-tinta-2">{a.subtitulo}</p>
                <div className="mt-4">
                  <BotaoLink to={`/aula/${a.slug}`} variante={destaque ? 'primario' : 'secundario'} className="py-2 text-sm">
                    {concluida ? 'Rever aula' : andamento ? 'Continuar' : 'Começar aula'} <ArrowRight className="size-4" aria-hidden />
                  </BotaoLink>
                </div>
              </Cartao>
            </li>
          );
        })}

        <li className="relative flex items-start gap-4">
          <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full border-2 border-tinta bg-amarelo sm:size-16">
            <Trophy className="size-6" aria-hidden />
          </span>
          <div className={cx('flex-1 rounded-2xl border-2 border-tinta bg-tinta p-6 text-papel', !proxima && !m.concluida && 'shadow-[4px_4px_0_0_#F6C453]')}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amarelo">Missão final</span>
              <span className="inline-flex items-center gap-1 text-xs text-papel/60">
                <Clock className="size-3.5" aria-hidden /> 15 min
              </span>
              {m.concluida && <Etiqueta cor="verde">Concluída · nota {nota.toLocaleString('pt-BR')}</Etiqueta>}
              {!m.concluida && m.tentativas.length > 0 && <Etiqueta cor="amarelo">Melhor nota até agora: {nota.toLocaleString('pt-BR')}</Etiqueta>}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold">Triagem de chamados com IA</h2>
            <p className="mt-1 text-sm text-papel/75">
              Monte um assistente que classifica chamados de suporte, teste com 8 casos difíceis e chegue à nota 10 sem quebrar nenhuma regra.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <BotaoLink to={m.concluida ? '/missao/certificado' : m.planoEnviado ? '/missao/laboratorio' : '/missao'} variante="amarelo" className="py-2 text-sm">
                {m.concluida ? 'Ver certificado' : m.planoEnviado ? 'Voltar ao laboratório' : 'Abrir missão'} <ArrowRight className="size-4" aria-hidden />
              </BotaoLink>
              {proxima && !m.planoEnviado && (
                <span className="inline-flex items-center gap-1.5 text-xs text-papel/60">
                  <Lock className="size-3.5" aria-hidden /> Recomendado depois das aulas, mas já está liberada
                </span>
              )}
              {m.concluida && (
                <span className="inline-flex items-center gap-1.5 text-xs text-papel/70">
                  <CheckCircle2 className="size-3.5" aria-hidden /> Trilha completa
                </span>
              )}
            </div>
          </div>
        </li>
      </ol>
    </div>
  );
}

export default function Inicio() {
  const { estado } = useEstado();
  return estado.nome ? <Jornada /> : <Boasvindas />;
}
