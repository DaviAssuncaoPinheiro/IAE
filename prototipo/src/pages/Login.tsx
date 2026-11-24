import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, GraduationHat02, ShieldTick, Users01 } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup, Label as AriaLabel } from 'react-aria-components';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Logo } from '@/components/app/brand';
import { CenaLogin } from '@/components/app/illustrations';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { usuarios, type Perfil } from '@/data/usuarios';

const opcoes: { perfil: Perfil; rotulo: string; icone: typeof Users01; texto: string }[] = [
  { perfil: 'estudante', rotulo: 'Estudante', icone: GraduationHat02, texto: 'Aulas e desafio' },
  { perfil: 'professor', rotulo: 'Professor', icone: Users01, texto: 'Turmas e prazos' },
  { perfil: 'monitor', rotulo: 'Monitor', icone: Eye, texto: 'Acompanha a turma' },
];

const destino: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

/** Acesso de demonstração: senha "admin" para todos. Usuário "admin" entra no perfil escolhido;
 *  "aluno", "professor" e "monitor" entram direto no perfil correspondente. */
export const SENHA_DEMO = 'admin';
const usuarioPerfil: Record<string, Perfil> = { aluno: 'estudante', estudante: 'estudante', professor: 'professor', monitor: 'monitor' };

export default function Login() {
  const { atualizar } = useDemo();
  const navegar = useNavigate();
  const [perfil, setPerfil] = useState<Perfil>('estudante');
  const [consentiu, setConsentiu] = useState(false);
  const [erro, setErro] = useState(false);
  const [termo, setTermo] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erroAcesso, setErroAcesso] = useState('');
  const invalido = erro && !consentiu;

  const mudarUsuario = (v: string) => {
    setUsuario(v);
    setErroAcesso('');
    const p = usuarioPerfil[v.trim().toLowerCase()];
    if (p) setPerfil(p);
  };

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    const nome = usuario.trim().toLowerCase();
    if (!nome || !senha) { setErroAcesso('Digite o usuário e a senha.'); return; }
    const perfilDoUsuario = nome === 'admin' || nome === usuarios[perfil].email ? perfil : usuarioPerfil[nome];
    if (!perfilDoUsuario || senha !== SENHA_DEMO) { setErroAcesso('Usuário ou senha incorretos. Use usuário admin e senha admin.'); return; }
    if (!consentiu) { setErro(true); return; }
    atualizar({ perfil: perfilDoUsuario, consentimentoEm: new Date().toISOString() });
    navegar(destino[perfilDoUsuario]);
  };

  return (
    <div className="grid min-h-dvh bg-primary lg:grid-cols-2">
      <section className="flex flex-col px-6 py-8 md:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[400px]">
            <h1 className="text-display-sm font-bold text-primary">Que bom ter você aqui</h1>
            <p className="mt-3 text-md text-tertiary">Entre no AgentLab para continuar aprendendo a usar IA com senso crítico.</p>

            <form onSubmit={entrar} className="mt-8 flex flex-col gap-5" noValidate>
              <AriaRadioGroup value={perfil} onChange={(v) => setPerfil(v as Perfil)} className="flex flex-col gap-1.5">
                <AriaLabel className="text-sm font-medium text-secondary">Entrar como</AriaLabel>
                <div className="grid grid-cols-3 gap-3">
                  {opcoes.map((o) => (
                    <AriaRadio key={o.perfil} value={o.perfil} className={({ isSelected, isFocusVisible }) => cx(
                      'relative flex cursor-pointer flex-col gap-2 rounded-2xl bg-primary p-3.5 ring-1 ring-secondary transition outline-focus-ring',
                      isSelected ? 'bg-brand-primary ring-2 ring-brand' : 'hover:bg-primary_hover',
                      isFocusVisible && 'outline-2 outline-offset-2',
                    )}>
                      {({ isSelected }) => (
                        <>
                          <o.icone className={cx('size-5', isSelected ? 'text-fg-brand-primary' : 'text-fg-quaternary')} aria-hidden />
                          <span className="text-sm font-semibold text-primary">{o.rotulo}</span>
                          <span className="text-xs text-tertiary">{o.texto}</span>
                          <RadioButtonBase isSelected={isSelected} className="absolute right-3 top-3" />
                        </>
                      )}
                    </AriaRadio>
                  ))}
                </div>
              </AriaRadioGroup>

              <Input id="usuario" label="Usuário" placeholder="admin" autoComplete="username" value={usuario} onChange={mudarUsuario} isInvalid={!!erroAcesso} size="md" />
              <Input id="senha" label="Senha" type="password" placeholder="admin" autoComplete="current-password" value={senha} onChange={(v) => { setSenha(v); setErroAcesso(''); }} isInvalid={!!erroAcesso} size="md"
                hint={erroAcesso || 'Demonstração: usuário admin e senha admin.'} />

              <div className={cx('rounded-2xl p-4 transition', invalido ? 'bg-error-primary ring-1 ring-error_subtle' : 'bg-secondary')}>
                <Checkbox
                  id="lgpd"
                  isSelected={consentiu}
                  onChange={(v) => { setConsentiu(v); setErro(false); }}
                  isInvalid={invalido}
                  label="Concordo com o uso pedagógico dos meus dados"
                  hint={<>Usamos suas escolhas e suas conversas com o tutor só para acompanhar o aprendizado (LGPD). <button type="button" onClick={() => setTermo(true)} className="font-semibold text-brand-secondary underline underline-offset-2">Ler o termo</button></>}
                />
                {invalido && <p role="alert" className="mt-2 pl-7 text-sm font-medium text-error-primary">Para entrar, é preciso aceitar o termo de uso de dados.</p>}
              </div>

              <Button type="submit" size="xl" iconTrailing={ArrowRight} className="mt-1 w-full">
                Entrar como {opcoes.find((o) => o.perfil === perfil)!.rotulo.toLowerCase()}
              </Button>
            </form>
          </div>
        </div>
        <p className="text-sm text-tertiary">Protótipo acadêmico · Informática Aplicada à Educação I</p>
      </section>

      <section className="relative hidden p-4 lg:block">
        <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-brand-primary px-14 pt-20">
          <div className="max-w-md">
            <p className="font-display text-display-sm font-bold leading-tight text-brand-primary">Use IA no trabalho sabendo por quê.</p>
            <p className="mt-4 text-lg text-brand-secondary">Planeje antes de montar, peça dicas em vez de respostas e registre suas decisões.</p>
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
                <p><strong className="font-semibold text-primary">O que coletamos:</strong> nome, e-mail, plano e montagens enviadas, conversas com o tutor e quanto você usou a IA.</p>
                <p><strong className="font-semibold text-primary">Para quê:</strong> acompanhar seu progresso, gerar feedback e ajudar o professor a ajustar a turma. Nada é vendido nem usado para treinar modelos.</p>
                <p><strong className="font-semibold text-primary">Quem vê:</strong> você, o professor da turma e a monitoria.</p>
                <p><strong className="font-semibold text-primary">Seus direitos:</strong> consultar, corrigir, exportar ou excluir seus dados a qualquer momento.</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-secondary p-6 pt-5">
              <Button color="secondary" size="lg" onPress={() => setTermo(false)}>Fechar</Button>
              <Button size="lg" onPress={() => { setConsentiu(true); setErro(false); setTermo(false); }}>Li e concordo</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
