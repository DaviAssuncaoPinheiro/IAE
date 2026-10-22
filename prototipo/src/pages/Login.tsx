import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CircleAlert, Eye, GraduationCap, Play, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, FieldTitle } from '@/components/ui/field';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { BorderBeam } from '@/components/magicui/border-beam';
import { Logo } from '@/components/app/brand';
import { useDemo } from '@/lib/store';
import { usuarios, type Perfil } from '@/data/usuarios';

const opcoes: { perfil: Perfil; rotulo: string; icone: typeof Users; texto: string }[] = [
  { perfil: 'estudante', rotulo: 'Estudante', icone: GraduationCap, texto: 'Trilhas, desafios e tutor' },
  { perfil: 'professor', rotulo: 'Professor', icone: Users, texto: 'Turmas, prazos e cotas' },
  { perfil: 'monitor', rotulo: 'Monitor', icone: Eye, texto: 'Acompanha o painel' },
];

const destino: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

/** Vitrine do produto no painel lateral: mini editor + resposta do tutor. */
function Vitrine() {
  const semMovimento = useReducedMotion();
  return (
    <div className="relative mx-auto mt-10 w-full max-w-[460px]" aria-hidden>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative overflow-hidden rounded-xl border border-white/10 bg-code-bg shadow-2xl shadow-black/40">
        <div className="flex items-center gap-2 border-b border-white/10 bg-code-chrome px-3.5 py-2.5">
          <span className="flex gap-1.5"><span className="size-2.5 rounded-full bg-[#ff5f57]" /><span className="size-2.5 rounded-full bg-[#febc2e]" /><span className="size-2.5 rounded-full bg-[#28c840]" /></span>
          <span className="ml-2 font-mono text-[11.5px] text-code-muted">triagem.py</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-[#238636] px-2 py-0.5 text-[11px] font-medium text-white"><Play className="size-3 fill-current" /> Executar</span>
        </div>
        <pre className="px-4 py-3.5 font-mono text-[12px] leading-[21px] text-code-text">
<span className="text-code-gutter">24 </span><span className="text-code-keyword">dados</span> = json.<span className="text-code-func">loads</span>(resposta.texto){'\n'}
<span className="text-code-gutter">25 </span><span className="text-code-keyword">return</span> dados{'\n'}
<span className="text-code-gutter">   </span><span className="text-code-muted"># #4823 → </span><span className="text-code-warn">"prioridade": "urgentíssima"</span>
        </pre>
        {!semMovimento && <BorderBeam size={90} duration={7} colorFrom="#79c0ff" colorTo="#d2a8ff" />}
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35 }} className="relative -mt-4 ml-auto w-[84%] rounded-xl border border-white/10 bg-white/[0.07] p-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="flex items-center gap-2 text-xs">
          <span className="grid size-6 place-items-center rounded-full bg-[conic-gradient(from_200deg,#79c0ff,#a78bfa,#f472b6,#79c0ff)]"><Sparkles className="size-3.5 text-white" /></span>
          <span className="font-medium text-white">Tutor</span>
          <span className="rounded-full bg-sky-400/15 px-2 py-0.5 text-[10.5px] font-medium text-sky-200">Nível 1 · Pergunta</span>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-white/80">O que no seu código impede que “urgentíssima” chegue ao sistema de chamados?</p>
      </motion.div>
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
  const invalido = erro && !consentiu;

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    if (!consentiu) { setErro(true); return; }
    atualizar({ perfil, consentimentoEm: new Date().toISOString() });
    navegar(destino[perfil]);
  };

  return (
    <div className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <section className="flex flex-col gap-4 p-6 md:p-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-[400px]">
            <h1 className="text-[28px] font-semibold tracking-[-0.03em]">Entrar no AgentLab</h1>
            <p className="mt-1.5 text-[15px] text-muted-foreground">Escolha o perfil para ver a experiência correspondente.</p>

            <form onSubmit={entrar} className="mt-7" noValidate>
              <FieldGroup className="gap-5">
                <FieldSet>
                  <FieldLegend variant="label">Perfil de acesso</FieldLegend>
                  <RadioGroup value={perfil} onValueChange={(v) => setPerfil(v as Perfil)} className="grid grid-cols-3 gap-2" aria-label="Perfil de acesso">
                    {opcoes.map((o) => (
                      <FieldLabel key={o.perfil} htmlFor={`perfil-${o.perfil}`} className="cursor-pointer rounded-lg! transition-colors hover:bg-accent/60">
                        <Field className="relative gap-2 p-3!">
                          <RadioGroupItem value={o.perfil} id={`perfil-${o.perfil}`} className="absolute right-3 top-3 w-4!" />
                          <o.icone className={`size-5 w-5! ${perfil === o.perfil ? 'text-primary' : 'text-muted-foreground'}`} aria-hidden />
                          <FieldContent className="gap-0.5">
                            <FieldTitle>{o.rotulo}</FieldTitle>
                            <FieldDescription className="text-xs leading-snug">{o.texto}</FieldDescription>
                          </FieldContent>
                        </Field>
                      </FieldLabel>
                    ))}
                  </RadioGroup>
                </FieldSet>

                <Field>
                  <FieldLabel htmlFor="email">E-mail institucional</FieldLabel>
                  <Input id="email" type="email" value={u.email} readOnly autoComplete="username" className="h-10" />
                </Field>
                <Field>
                  <div className="flex items-center">
                    <FieldLabel htmlFor="senha">Senha</FieldLabel>
                    <button type="button" className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Esqueci a senha</button>
                  </div>
                  <Input id="senha" type="password" defaultValue="demonstracao" autoComplete="current-password" className="h-10" />
                  <FieldDescription>Conta de demonstração de {u.nome}. Os dados já vêm preenchidos.</FieldDescription>
                </Field>

                <Field orientation="horizontal" data-invalid={invalido} className={`rounded-lg border p-3.5 transition-colors ${invalido ? 'border-destructive/50 bg-danger-soft' : 'bg-muted/40'}`}>
                  <Checkbox id="lgpd" checked={consentiu} onCheckedChange={(c) => { setConsentiu(c === true); setErro(false); }} aria-invalid={invalido} aria-describedby="lgpd-texto" />
                  <FieldContent>
                    <FieldLabel htmlFor="lgpd" className="font-medium text-foreground">Concordo com o uso pedagógico dos meus dados</FieldLabel>
                    <FieldDescription id="lgpd-texto" className="text-[13px]">
                      Código, interações com o tutor e consumo de tokens, apenas para fins pedagógicos, conforme a LGPD.{' '}
                      <button type="button" onClick={() => setTermo(true)} className="font-medium text-primary underline-offset-4 hover:underline">Ler o termo</button>
                    </FieldDescription>
                    {invalido && <FieldError role="alert" className="flex items-center gap-1.5"><CircleAlert className="size-3.5" /> Para entrar, é preciso aceitar o termo de uso de dados.</FieldError>}
                  </FieldContent>
                </Field>

                <Button type="submit" size="lg" className="h-11 w-full text-[15px] shadow-[0_1px_0_rgb(255_255_255/0.2)_inset,0_6px_16px_-6px_color-mix(in_oklch,var(--primary)_60%,transparent)]">
                  Entrar como {opcoes.find((o) => o.perfil === perfil)!.rotulo.toLowerCase()} <ArrowRight />
                </Button>
              </FieldGroup>
            </form>
            <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-px size-4 shrink-0 text-success" aria-hidden /> Você pode revogar o consentimento e pedir a exclusão dos dados a qualquer momento.
            </p>
          </motion.div>
        </div>
        <p className="text-xs text-muted-foreground">Informática Aplicada à Educação I · Davi Guilherme, Rafael Santos e Pedro Yutaro</p>
      </section>

      <section className="relative hidden p-3 lg:sticky lg:top-0 lg:block lg:h-svh">
        <div className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl bg-[radial-gradient(120%_80%_at_80%_0%,oklch(0.42_0.2_275)_0%,oklch(0.22_0.06_272)_45%,oklch(0.15_0.02_272)_100%)] px-12 py-12 text-white xl:px-16">
          <DotPattern width={22} height={22} cr={1} className="text-white/[0.12] [mask-image:radial-gradient(70%_60%_at_60%_40%,black,transparent)]" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/60">Para os períodos finais de TI</p>
            <h2 className="mt-4 max-w-[16ch] text-[46px] font-semibold leading-[1.04] tracking-[-0.035em]">
              Use IA no seu código{' '}
              <AnimatedGradientText colorFrom="#a5b4fc" colorTo="#f0abfc" speed={1.2}>sabendo por quê.</AnimatedGradientText>
            </h2>
            <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-white/70">
              Especifique antes de implementar, peça dicas em vez de respostas e registre cada decisão tomada com ajuda da IA.
            </p>
            <Vitrine />
          </div>
        </div>
      </section>

      <Dialog open={termo} onOpenChange={setTermo}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Termo de uso de dados</DialogTitle>
            <DialogDescription>Resumo em linguagem simples (LGPD, Lei nº 13.709/2018).</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p><strong className="font-medium text-foreground">O que coletamos:</strong> nome, e-mail institucional, especificações e código enviados, mensagens trocadas com o tutor e quantidade de tokens consumidos.</p>
            <p><strong className="font-medium text-foreground">Para quê:</strong> acompanhar seu progresso, gerar feedback e permitir que o professor ajuste a turma. Nada é vendido nem usado para treinar modelos.</p>
            <p><strong className="font-medium text-foreground">Quem vê:</strong> você, o professor da turma e a monitoria. Dados pessoais são mascarados antes de qualquer envio a serviços de IA.</p>
            <p><strong className="font-medium text-foreground">Seus direitos:</strong> consultar, corrigir, exportar ou excluir seus dados pelo menu do perfil.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTermo(false)}>Fechar</Button>
            <Button onClick={() => { setConsentiu(true); setErro(false); setTermo(false); }}>Li e concordo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
