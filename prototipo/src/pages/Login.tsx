import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, GraduationCap, KeyRound, Lightbulb, Mail, ShieldCheck, Users } from 'lucide-react';
import { Logo, Modal } from '../components/ui';
import { useDemo } from '../lib/store';
import { usuarios, type Perfil } from '../data/usuarios';

const opcoes: { perfil: Perfil; rotulo: string; icone: typeof Users; texto: string }[] = [
  { perfil: 'estudante', rotulo: 'Estudante', icone: GraduationCap, texto: 'Trilhas, desafios e tutor' },
  { perfil: 'professor', rotulo: 'Professor', icone: Users, texto: 'Turmas, prazos e cotas' },
  { perfil: 'monitor', rotulo: 'Monitor', icone: Eye, texto: 'Acompanha o painel' },
];

const destino: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

function Vitrine() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-[440px]" aria-hidden>
      <div className="rounded-2xl border border-white/10 bg-ink-800/90 p-5 shadow-modal">
        <div className="flex items-center gap-2 font-mono text-2xs uppercase text-[#8C909A]">
          <span className="h-2 w-2 rounded-full bg-marker" /> especificação · antes do código
        </div>
        <p className="mt-3 text-[13.5px] leading-relaxed text-[#D9D4C8]">
          <span className="text-white">Critério:</span> 100% das respostas em JSON válido; confiança &lt; 0,6 vai para revisão humana.
        </p>
        <pre className="mt-4 overflow-hidden rounded-lg bg-ink-950 p-3.5 font-mono text-[12px] leading-6 text-[#E6E1D6]">
{`{ `}<span className="text-[#9DB8FF]">"categoria"</span>{`: `}<span className="text-[#8FD6B4]">"técnico"</span>{`,
  `}<span className="text-[#9DB8FF]">"prioridade"</span>{`: `}<span className="text-[#F59E8B]">"urgentíssima"</span>{` }`}
        </pre>
      </div>
      <div className="absolute -bottom-10 -right-4 w-[78%] rounded-2xl border border-tutor/30 bg-white p-4 shadow-modal sm:-right-10">
        <div className="flex items-center gap-2 text-xs font-semibold text-tutor-ink">
          <Lightbulb className="h-4 w-4" /> Tutor · dica nível 1
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">O que no seu código impede que “urgentíssima” chegue ao sistema de chamados?</p>
      </div>
    </div>
  );
}

export default function Login() {
  const { atualizar } = useDemo();
  const navegar = useNavigate();
  const [perfil, setPerfil] = useState<Perfil>('estudante');
  const [consentiu, setConsentiu] = useState(false);
  const [erro, setErro] = useState(false);
  const [termo, setTermo] = useState(false);
  const u = usuarios[perfil];

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    if (!consentiu) { setErro(true); return; }
    atualizar({ perfil, consentimentoEm: new Date().toISOString() });
    navegar(destino[perfil]);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <section className="dark-scope relative hidden overflow-hidden bg-ink-900 px-12 py-10 text-white lg:flex lg:flex-col xl:px-16">
        <div className="dot-grid absolute inset-0" aria-hidden />
        <div className="absolute -left-24 bottom-[-180px] h-[420px] w-[420px] rounded-full bg-brand/40 blur-3xl" aria-hidden />
        <div className="relative"><Logo claro /></div>
        <div className="relative my-auto py-10">
          <p className="font-mono text-2xs uppercase text-marker">Para os períodos finais de TI</p>
          <h1 className="mt-4 max-w-[15ch] font-display text-[52px] font-bold leading-[1.02] text-white">
            Use IA no seu código <span className="text-marker">sabendo por quê.</span>
          </h1>
          <p className="mt-5 max-w-md text-[16px] leading-relaxed text-[#BDB8AC]">
            Especifique antes de implementar, peça dicas em vez de respostas e registre cada decisão tomada com ajuda da IA.
          </p>
          <Vitrine />
        </div>
        <p className="relative text-xs text-[#8C909A]">Informática Aplicada à Educação I · Davi Guilherme, Rafael Santos e Pedro Yutaro</p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[440px] animate-rise">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="text-[32px] font-bold leading-tight">Entrar no AgentLab</h2>
          <p className="mt-2 text-ink-2">Escolha o perfil para ver a experiência correspondente.</p>

          <form onSubmit={entrar} className="mt-8 space-y-5" noValidate>
            <fieldset>
              <legend className="label">Perfil de acesso</legend>
              <div role="radiogroup" aria-label="Perfil de acesso" className="grid grid-cols-3 gap-2">
                {opcoes.map((o) => {
                  const sel = o.perfil === perfil;
                  return (
                    <label key={o.perfil} className={`relative cursor-pointer rounded-xl border p-3 transition-all ${sel ? 'border-brand bg-brand-soft/60 shadow-[0_0_0_1px_#0E5E57]' : 'border-line-strong bg-white hover:border-ink-3'}`}>
                      <input type="radio" name="perfil" value={o.perfil} checked={sel} onChange={() => setPerfil(o.perfil)} className="peer sr-only" />
                      <span className="pointer-events-none absolute inset-0 rounded-xl peer-focus-visible:outline peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand" />
                      <o.icone className={`h-5 w-5 ${sel ? 'text-brand' : 'text-ink-3'}`} aria-hidden />
                      <span className="mt-2 block text-sm font-semibold">{o.rotulo}</span>
                      <span className="block text-xs leading-snug text-ink-3">{o.texto}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="email" className="label">E-mail institucional</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-3" aria-hidden />
                <input id="email" type="email" className="field pl-10" value={u.email} readOnly autoComplete="username" />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <label htmlFor="senha" className="label">Senha</label>
                <button type="button" className="text-[13px] font-medium text-brand hover:underline">Esqueci a senha</button>
              </div>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-3" aria-hidden />
                <input id="senha" type="password" className="field pl-10" defaultValue="demonstracao" autoComplete="current-password" />
              </div>
              <p className="hint mt-1.5">Conta de demonstração de {u.nome}. Os dados já vêm preenchidos.</p>
            </div>

            <div className={`rounded-xl border p-4 transition-colors ${erro && !consentiu ? 'border-bad bg-bad-soft/50' : 'border-line bg-white'}`}>
              <label className="flex cursor-pointer gap-3">
                <input
                  type="checkbox"
                  checked={consentiu}
                  onChange={(e) => { setConsentiu(e.target.checked); setErro(false); }}
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded accent-brand"
                  aria-describedby="lgpd-texto"
                  aria-invalid={erro && !consentiu}
                />
                <span id="lgpd-texto" className="text-[13.5px] leading-relaxed text-ink-2">
                  Concordo com o uso dos meus dados de aprendizagem (código, interações com o tutor e consumo de tokens) apenas para fins pedagógicos, conforme a LGPD.{' '}
                  <button type="button" onClick={() => setTermo(true)} className="font-semibold text-brand underline-offset-2 hover:underline">Ler o termo</button>
                </span>
              </label>
              {erro && !consentiu && <p className="mt-2 pl-[30px] text-[13px] font-semibold text-bad" role="alert">Para entrar, é preciso aceitar o termo de uso de dados.</p>}
            </div>

            <button type="submit" className="btn-primary h-12 w-full text-[15px]">
              Entrar como {opcoes.find((o) => o.perfil === perfil)!.rotulo.toLowerCase()} <ArrowRight className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </form>
          <p className="mt-6 flex items-center gap-2 text-xs text-ink-3">
            <ShieldCheck className="h-4 w-4 text-ok" aria-hidden /> Você pode revogar o consentimento e pedir a exclusão dos dados a qualquer momento.
          </p>
        </div>
      </section>

      <Modal aberto={termo} aoFechar={() => setTermo(false)} titulo="Termo de uso de dados" descricao="Resumo em linguagem simples (LGPD, Lei nº 13.709/2018).">
        <div className="space-y-3 px-6 py-5 text-[14px] leading-relaxed text-ink-2">
          <p><strong className="text-ink">O que coletamos:</strong> nome, e-mail institucional, especificações e código enviados, mensagens trocadas com o tutor e quantidade de tokens consumidos.</p>
          <p><strong className="text-ink">Para quê:</strong> acompanhar seu progresso, gerar feedback e permitir que o professor ajuste a turma. Nada é vendido nem usado para treinar modelos.</p>
          <p><strong className="text-ink">Quem vê:</strong> você, o professor da turma e a monitoria. Dados pessoais são mascarados antes de qualquer envio a serviços de IA.</p>
          <p><strong className="text-ink">Seus direitos:</strong> consultar, corrigir, exportar ou excluir seus dados pelo menu do perfil.</p>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button className="btn-secondary" onClick={() => setTermo(false)}>Fechar</button>
          <button className="btn-primary" onClick={() => { setConsentiu(true); setErro(false); setTermo(false); }}>Li e concordo</button>
        </div>
      </Modal>
    </div>
  );
}
