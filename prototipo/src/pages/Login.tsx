import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, GraduationHat02, ShieldTick, Users01 } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup, Label as AriaLabel } from 'react-aria-components';
import type { Perfil } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Logo } from '@/components/app/brand';
import { CenaLogin } from '@/components/app/illustrations';
import { ApiErro } from '@/lib/api';
import { SENHA_DEMO, USUARIOS_DEMO, inicioPorPerfil, useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

const opcoes: { perfil: Perfil; rotulo: string; icone: typeof Users01; texto: string }[] = [
  { perfil: 'estudante', rotulo: 'Estudante', icone: GraduationHat02, texto: 'Trilhas e desafios' },
  { perfil: 'professor', rotulo: 'Professor', icone: Users01, texto: 'Turmas e prazos' },
  { perfil: 'monitor', rotulo: 'Monitor', icone: Eye, texto: 'Acompanha a turma' },
];

const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

type Erros = Partial<Record<'email' | 'senha' | 'consentimento', string>>;

export default function Login() {
  const { usuario, carregando, entrar } = useSessao();
  const navegar = useNavigate();
  const [perfil, setPerfil] = useState<Perfil>('estudante');
  const [email, setEmail] = useState(USUARIOS_DEMO.estudante.email);
  const [senha, setSenha] = useState(SENHA_DEMO);
  const [consentiu, setConsentiu] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [erroServidor, setErroServidor] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [termo, setTermo] = useState(false);

  if (!carregando && usuario && !enviando) return <Navigate to={inicioPorPerfil[usuario.perfil]} replace />;

  const escolherPerfil = (p: Perfil) => {
    setPerfil(p);
    setEmail(USUARIOS_DEMO[p].email);
    setSenha(SENHA_DEMO);
    setErros((e) => ({ ...e, email: undefined, senha: undefined }));
    setErroServidor(null);
  };

  const validar = (): Erros => {
    const e: Erros = {};
    if (!email.trim()) e.email = 'Digite seu e-mail.';
    else if (!emailValido(email)) e.email = 'Confira o e-mail. Ele precisa ter @ e um domínio.';
    if (!senha) e.senha = 'Digite sua senha.';
    if (!consentiu) e.consentimento = 'Para entrar, é preciso aceitar o termo de uso de dados.';
    return e;
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validar();
    setErros(e);
    setErroServidor(null);
    if (Object.keys(e).length) {
      document.getElementById(e.email ? 'email' : e.senha ? 'senha' : 'lgpd')?.focus();
      return;
    }
    setEnviando(true);
    try {
      const u = await entrar({ email: email.trim(), senha, perfil, consentimento: true });
      navegar(inicioPorPerfil[u.perfil], { replace: true });
    } catch (err) {
      setErroServidor(err instanceof ApiErro ? err.message : 'Não foi possível entrar agora. Tente de novo.');
      setEnviando(false);
    }
  };

  const rotulo = opcoes.find((o) => o.perfil === perfil)!.rotulo.toLowerCase();

  return (
    <div className="grid min-h-dvh bg-primary lg:grid-cols-2">
      <section className="flex flex-col px-4 py-8 sm:px-6 md:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">
            <h1 className="text-display-sm font-bold text-primary">Que bom ter você aqui</h1>
            <p className="mt-3 text-md text-tertiary">Entre no AgentLab para montar, testar e defender o seu agente de IA.</p>

            <form onSubmit={enviar} className="mt-8 flex flex-col gap-5" noValidate>
              <AriaRadioGroup value={perfil} onChange={(v) => escolherPerfil(v as Perfil)} className="flex flex-col gap-1.5">
                <AriaLabel className="text-sm font-medium text-secondary">Entrar como</AriaLabel>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {opcoes.map((o) => (
                    <AriaRadio key={o.perfil} value={o.perfil} className={({ isSelected, isFocusVisible }) => cx(
                      'relative flex cursor-pointer flex-col gap-2 rounded-2xl bg-primary p-3 ring-1 ring-secondary transition outline-focus-ring sm:p-3.5',
                      isSelected ? 'bg-brand-primary ring-2 ring-brand' : 'hover:bg-primary_hover',
                      isFocusVisible && 'outline-2 outline-offset-2',
                    )}>
                      {({ isSelected }) => (
                        <>
                          <o.icone className={cx('size-5', isSelected ? 'text-fg-brand-primary' : 'text-fg-quaternary')} aria-hidden />
                          <span className="text-sm font-semibold text-primary">{o.rotulo}</span>
                          <span className="hidden text-xs text-tertiary sm:block">{o.texto}</span>
                          <RadioButtonBase isSelected={isSelected} className="absolute right-3 top-3" />
                        </>
                      )}
                    </AriaRadio>
                  ))}
                </div>
              </AriaRadioGroup>

              <Input
                id="email"
                label="E-mail"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(v) => { setEmail(v); setErros((e) => ({ ...e, email: undefined })); }}
                isInvalid={!!erros.email}
                hint={erros.email}
                size="md"
              />
              <Input
                id="senha"
                label="Senha"
                type="password"
                autoComplete="current-password"
                value={senha}
                onChange={(v) => { setSenha(v); setErros((e) => ({ ...e, senha: undefined })); }}
                isInvalid={!!erros.senha}
                hint={erros.senha ?? `Conta de demonstração de ${USUARIOS_DEMO[perfil].nome}. Senha: ${SENHA_DEMO}.`}
                size="md"
              />

              <div className={cx('rounded-2xl p-4 transition', erros.consentimento ? 'bg-error-primary ring-1 ring-error_subtle' : 'bg-secondary')}>
                <Checkbox
                  id="lgpd"
                  isSelected={consentiu}
                  onChange={(v) => { setConsentiu(v); setErros((e) => ({ ...e, consentimento: undefined })); }}
                  isInvalid={!!erros.consentimento}
                  label="Concordo com o uso pedagógico dos meus dados"
                  hint={<>Usamos sua especificação, seu agente e suas conversas com o tutor só para acompanhar o aprendizado (LGPD). <button type="button" onClick={() => setTermo(true)} className="font-semibold text-brand-secondary underline underline-offset-2">Ler o termo</button></>}
                />
                {erros.consentimento && <p role="alert" className="mt-2 pl-7 text-sm font-medium text-error-primary">{erros.consentimento}</p>}
              </div>

              {erroServidor && (
                <p role="alert" className="flex items-start gap-2 rounded-2xl bg-error-primary p-4 text-sm font-medium text-error-primary ring-1 ring-error_subtle">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {erroServidor}
                </p>
              )}

              <Button type="submit" size="xl" iconTrailing={ArrowRight} className="mt-1 w-full" isLoading={enviando} showTextWhileLoading>
                {enviando ? 'Entrando…' : `Entrar como ${rotulo}`}
              </Button>
            </form>
          </div>
        </div>
        <p className="text-sm text-tertiary">Protótipo acadêmico · Informática Aplicada à Educação I</p>
      </section>

      <section className="relative hidden p-4 lg:block">
        <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-brand-primary px-14 pt-20">
          <div className="max-w-md">
            <p className="font-display text-display-sm font-bold leading-tight text-brand-primary">Especifique. Monte. Teste. Defenda.</p>
            <p className="mt-4 text-lg text-brand-secondary">Escreva o que o agente deve fazer, monte com blocos, veja cada passo por dentro e explique suas decisões.</p>
          </div>
          <CenaLogin className="absolute inset-x-0 bottom-0 w-full" />
        </div>
      </section>

      <ModalOverlay isOpen={termo} onOpenChange={setTermo} isDismissable>
        <Modal className="max-w-[480px]">
          <Dialog aria-label="Termo de uso de dados">
            <div className="p-6">
              <FeaturedIcon icon={ShieldTick} color="brand" theme="light" size="lg" />
              <h2 className="mt-4 text-lg font-bold text-primary">Termo de uso de dados</h2>
              <p className="mt-1 text-sm text-tertiary">Resumo em linguagem simples (LGPD, Lei nº 13.709/2018).</p>
              <div className="mt-5 space-y-3 text-sm text-secondary">
                <p><strong className="font-semibold text-primary">O que coletamos:</strong> nome, e-mail, especificação, agente montado, resultados da banca, conversas com o tutor e quanto você usou a IA.</p>
                <p><strong className="font-semibold text-primary">Para quê:</strong> acompanhar seu progresso, gerar retorno e ajudar o professor a ajustar a turma. Nada é vendido nem usado para treinar modelos.</p>
                <p><strong className="font-semibold text-primary">Quem vê:</strong> você, o professor da turma e a monitoria.</p>
                <p><strong className="font-semibold text-primary">Seus direitos:</strong> consultar, corrigir, exportar ou excluir seus dados a qualquer momento.</p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-secondary p-6 pt-5 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={() => setTermo(false)}>Fechar</Button>
              <Button size="lg" onPress={() => { setConsentiu(true); setErros((e) => ({ ...e, consentimento: undefined })); setTermo(false); }}>Li e concordo</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
