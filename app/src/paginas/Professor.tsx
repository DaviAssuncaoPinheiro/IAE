import { useEffect, useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { Check, Clock, Copy, Lock, MessagesSquare, QrCode, Target, Users, FlaskConical, Sparkles, Maximize2, X } from 'lucide-react';
import { aulas } from '@/conteudo/aulas';
import { Botao, BotaoLink, Cartao, Etiqueta } from '@/componentes/ui';

function QR({ texto, tamanho = 220 }: { texto: string; tamanho?: number }) {
  const caminho = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(texto);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c},${r}h1v1h-1z`;
    return { d, n };
  }, [texto]);
  return (
    <svg viewBox={`-2 -2 ${caminho.n + 4} ${caminho.n + 4}`} width={tamanho} height={tamanho} role="img" aria-label={`QR code para ${texto}`} className="rounded-xl bg-white">
      <path d={caminho.d} fill="#16201c" shapeRendering="crispEdges" />
    </svg>
  );
}

const roteiro = [
  { min: '0–5', t: 'Abertura', d: 'Pergunte: "Quem já copiou uma resposta de IA sem conferir?" Projete o QR code abaixo e peça para todos entrarem.' },
  { min: '5–25', t: 'Aulas 1 a 4 (individual)', d: 'Cada estudante faz as 4 aulas no próprio ritmo, no celular ou notebook. Cada uma leva 8 a 10 minutos e tem atividade prática.' },
  { min: '25–40', t: 'Missão em duplas', d: 'As duplas montam o assistente no laboratório e tentam chegar à nota 10. Peça que usem o tutor antes de pedir ajuda.' },
  { min: '40–50', t: 'Discussão', d: 'Compare as respostas do diário: qual bloco mais mudou o resultado? Onde a turma não confiaria na IA sozinha?' },
];

const objetivos = [
  { nivel: 'Compreender', t: 'Explicar por que um modelo de linguagem pode inventar informação com confiança.', aula: 'Aula 1' },
  { nivel: 'Aplicar', t: 'Escrever um prompt com papel, tarefa, regras, formato e exemplos.', aula: 'Aula 2' },
  { nivel: 'Analisar', t: 'Identificar onde a saída da IA quebra um contrato e como validá-la.', aula: 'Aula 3 e missão' },
  { nivel: 'Avaliar', t: 'Decidir o que a IA pode ver e decidir sozinha, e justificar por escrito.', aula: 'Aula 4 e diário' },
];

const perguntas = [
  'A IA com nota 10 no laboratório está pronta para produção? O que mais você testaria?',
  'Revisão humana resolve tudo? O que acontece quando ela vira gargalo?',
  'Se o modelo diz que tem confiança 0,95, isso é garantia de acerto?',
  'Quem é responsável quando a IA classifica errado um chamado crítico?',
];

export default function Professor() {
  const [url, setUrl] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [projetar, setProjetar] = useState(false);
  useEffect(() => {
    setUrl(window.location.origin + window.location.pathname);
  }, []);

  useEffect(() => {
    if (!projetar) return;
    const fechar = (e: KeyboardEvent) => e.key === 'Escape' && setProjetar(false);
    window.addEventListener('keydown', fechar);
    return () => window.removeEventListener('keydown', fechar);
  }, [projetar]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* sem permissão de área de transferência */
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="max-w-3xl">
        <Etiqueta cor="azul">Para professores</Etiqueta>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Uma aula de 50 minutos sobre IA, pronta para usar.</h1>
        <p className="mt-3 text-lg text-tinta-2">
          Sem cadastro, sem instalação e sem custo por aluno. A turma entra pelo link, faz 4 aulas curtas e uma missão prática. Você conduz a discussão.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <Cartao className="flex flex-col items-center gap-4 p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold">
            <QrCode className="size-5" aria-hidden /> Link para a turma
          </h2>
          {url && <QR texto={url} />}
          <code className="max-w-60 break-all text-center text-xs text-tinta-2">{url}</code>
          <div className="flex gap-2">
            <Botao variante="secundario" onClick={copiar} className="py-2 text-sm">
              {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />} {copiado ? 'Copiado' : 'Copiar'}
            </Botao>
            <Botao onClick={() => setProjetar(true)} className="py-2 text-sm">
              <Maximize2 className="size-4" aria-hidden /> Projetar
            </Botao>
          </div>
        </Cartao>

        <Cartao className="p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Clock className="size-5" aria-hidden /> Roteiro sugerido
          </h2>
          <ol className="mt-4 flex flex-col gap-3">
            {roteiro.map((r) => (
              <li key={r.min} className="flex gap-4">
                <span className="w-16 shrink-0 self-start rounded-lg border-2 border-tinta bg-amarelo py-1 text-center font-mono text-sm font-bold">{r.min}</span>
                <div>
                  <p className="font-semibold">{r.t}</p>
                  <p className="text-sm text-tinta-2">{r.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Cartao>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Cartao className="p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Target className="size-5" aria-hidden /> Objetivos de aprendizagem
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {objetivos.map((o) => (
              <li key={o.nivel} className="flex items-start gap-3">
                <Etiqueta cor="verde" className="mt-0.5 w-28 shrink-0 justify-center">
                  {o.nivel}
                </Etiqueta>
                <span className="text-[15px]">
                  {o.t} <span className="text-xs text-tinta-3">({o.aula})</span>
                </span>
              </li>
            ))}
          </ul>
        </Cartao>
        <Cartao className="p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <MessagesSquare className="size-5" aria-hidden /> Perguntas para a discussão
          </h2>
          <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-[15px]">
            {perguntas.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Cartao>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Cartao className="p-6">
          <FlaskConical className="size-6 text-verde" aria-hidden />
          <h2 className="mt-2 font-display text-lg font-bold">A IA é de verdade?</h2>
          <p className="mt-1 text-sm text-tinta-2">
            Por padrão, o laboratório usa um <strong>simulador</strong> que reproduz falhas reais de modelos (valores inventados, texto fora do formato, confusão
            entre categorias). Assim todos veem os mesmos erros, a aula não depende de internet rápida e não há custo.
          </p>
        </Cartao>
        <Cartao className="p-6">
          <Sparkles className="size-6 text-[#8a6100]" aria-hidden />
          <h2 className="mt-2 font-display text-lg font-bold">Modo IA de verdade</h2>
          <p className="mt-1 text-sm text-tinta-2">
            Se o servidor tiver uma chave de API configurada, aparece o botão <strong>IA de verdade</strong> no laboratório: os mesmos 8 chamados vão para um
            modelo real e passam pelos mesmos critérios. Ótimo para comparar simulação e realidade.
          </p>
        </Cartao>
        <Cartao className="p-6">
          <Lock className="size-6 text-azul" aria-hidden />
          <h2 className="mt-2 font-display text-lg font-bold">Privacidade</h2>
          <p className="mt-1 text-sm text-tinta-2">
            Não há login nem coleta de dados. Nome e progresso ficam apenas no navegador de cada estudante. No modo real, só a configuração de blocos é enviada,
            nunca texto digitado pelo aluno.
          </p>
        </Cartao>
      </div>

      <Cartao className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Users className="size-5" aria-hidden /> Conteúdo da trilha
          </h2>
          <p className="mt-1 text-sm text-tinta-2">
            {aulas.map((a) => `${a.id}. ${a.titulo} (${a.minutos} min)`).join(' · ')} · Missão: Triagem de chamados (15 min)
          </p>
        </div>
        <BotaoLink to="/">Ver como estudante</BotaoLink>
      </Cartao>

      {projetar && url && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-papel p-6" role="dialog" aria-modal aria-label="QR code em tela cheia">
          <button onClick={() => setProjetar(false)} className="absolute right-6 top-6 grid size-12 place-items-center rounded-xl border-2 border-tinta bg-cartao" aria-label="Fechar">
            <X className="size-6" />
          </button>
          <p className="font-display text-4xl font-extrabold">Aponte a câmera e entre</p>
          <QR texto={url} tamanho={Math.min(520, typeof window !== 'undefined' ? window.innerHeight - 260 : 520)} />
          <p className="font-mono text-2xl font-bold">{url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
        </div>
      )}
    </div>
  );
}
