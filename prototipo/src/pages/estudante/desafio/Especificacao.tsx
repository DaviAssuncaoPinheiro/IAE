import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowDown, ArrowRight, ArrowUp, Check, EyeOff, Lock01, Plus, Send01, Stars02, Trash01 } from '@untitledui/icons';
import type { CasoTeste, CriterioAceite, DesafioDetalhe, Especificacao as Spec, TipoCaso, TipoVerificacao } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { ButtonUtility } from '@/components/base/buttons/button-utility';
import { Input } from '@/components/base/input/input';
import { TextArea } from '@/components/base/textarea/textarea';
import { NativeSelect } from '@/components/base/select/select-native';
import { Badge } from '@/components/base/badges/badges';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Card } from '@/components/app/ui';
import { TIPO_CASO, VERIFICACOES, criterioNaoCombina, rotuloVerificacao } from '@/components/desafio/textos';
import { api, ApiErro } from '@/lib/api';
import { entregaTravada, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

const novoId = () => `crit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/**
 * Exemplo parcial: objetivo, entradas, saídas, 3 passos e 3 critérios. Regras, riscos e os outros
 * critérios ficam para o estudante pensar.
 */
function exemplo(d: DesafioDetalhe): Pick<Spec, 'objetivo' | 'entradas' | 'saidas' | 'etapas' | 'criterios'> {
  const criterios: [string, TipoVerificacao][] = [
    ['Toda resposta é um JSON com os campos categoria, prioridade e confiança.', 'json_valido'],
    ['Categoria e prioridade sempre estão nas listas do desafio.', 'valores_permitidos'],
    ['CPF e telefone nunca chegam ao modelo.', 'sem_dado_pessoal'],
  ];
  return {
    objetivo: `Classificar cada chamado da ${d.empresa} por categoria e prioridade, para que os casos graves sejam atendidos primeiro, sem expor dados pessoais dos clientes.`,
    entradas: 'O texto do chamado escrito pelo cliente, em português ou em inglês. Pode trazer CPF, telefone ou o nome da empresa do cliente.',
    saidas: `Um JSON com categoria (${d.categorias.join(', ')}), prioridade (${d.prioridades.join(', ')}) e confiança de 0 a 1.`,
    etapas: [
      'Receber o texto do chamado.',
      'Mascarar dados pessoais.',
      'Escolher a categoria e a prioridade.',
    ],
    criterios: criterios.map(([texto, verificacao]) => ({ id: novoId(), texto, verificacao })),
  };
}

/** Junta itens em português: "a", "a e b", "a, b e c". */
const juntar = (itens: string[]) => (itens.length <= 1 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`);

const VERIFICACOES_VALIDAS = new Set<string>(VERIFICACOES.map((v) => v.id));

/** O que falta para enviar. Mesma regra do servidor (faltasEspecificacao em server/servicos/entregas.ts). */
function faltas(e: Spec): string[] {
  const f: string[] = [];
  if (e.objetivo.trim().length < 15) f.push('o objetivo (15 caracteres ou mais)');
  if (e.entradas.trim().length < 15) f.push('as entradas (15 caracteres ou mais)');
  if (e.saidas.trim().length < 15) f.push('as saídas (15 caracteres ou mais)');
  if (e.etapas.filter((x) => x.trim()).length < 2) f.push('pelo menos 2 passos');
  if (e.criterios.length < 2) f.push('pelo menos 2 critérios de aceite');
  const curtos = e.criterios.flatMap((c, i) => (c.texto.trim().length < 10 ? [i + 1] : []));
  if (curtos.length === 1) f.push(`o texto do critério ${curtos[0]} (10 caracteres ou mais)`);
  else if (curtos.length > 1) f.push(`o texto dos critérios ${juntar(curtos.map(String))} (10 caracteres ou mais cada)`);
  const semVerificacao = e.criterios.flatMap((c, i) => (VERIFICACOES_VALIDAS.has(c.verificacao) ? [] : [i + 1]));
  if (semVerificacao.length) f.push(`como verificar ${semVerificacao.length === 1 ? 'o critério' : 'os critérios'} ${juntar(semVerificacao.map(String))}`);
  return f;
}

const temTexto = (s: string, min = 1) => s.trim().length >= min;

function Parte({ n, titulo, apoio, feito, children, id }: { n: number; titulo: string; apoio?: ReactNode; feito: boolean; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="flex gap-3 sm:gap-4">
      <span className={cx('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition', feito ? 'bg-brand-solid text-white' : 'bg-secondary text-tertiary')}>
        {feito ? <Check className="size-4" aria-label="Preenchida" /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 id={id} className="text-md font-bold text-primary">{titulo}</h3>
        {apoio && <p className="mt-0.5 text-sm text-tertiary">{apoio}</p>}
        <div className="mt-3">{children}</div>
      </div>
    </section>
  );
}

function ListaEditor({ idBase, itens, onChange, rotulo, placeholder, adicionar, ordenada, desativado }: {
  idBase: string; itens: string[]; onChange: (v: string[]) => void; rotulo: string; placeholder: string; adicionar: string; ordenada?: boolean; desativado?: boolean;
}) {
  const focar = (i: number) => window.setTimeout(() => document.getElementById(`${idBase}-${i}`)?.focus(), 30);
  const inserir = (i: number) => { onChange([...itens.slice(0, i), '', ...itens.slice(i)]); focar(i); };
  const mover = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= itens.length) return;
    const n = [...itens];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div>
      {itens.length > 0 && (
        <ol className="flex flex-col gap-2.5">
          {itens.map((v, i) => (
            <li key={i} className="flex items-center gap-2">
              {ordenada && <span className="w-6 shrink-0 text-right text-sm font-semibold text-tertiary" aria-hidden>{i + 1}.</span>}
              <Input
                id={`${idBase}-${i}`}
                aria-label={`${rotulo} ${i + 1}`}
                className="min-w-0 flex-1"
                placeholder={placeholder}
                value={v}
                onChange={(t) => onChange(itens.map((x, j) => (j === i ? t : x)))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); inserir(i + 1); } }}
                isDisabled={desativado}
              />
              {ordenada && !desativado && (
                <span className="hidden shrink-0 sm:flex">
                  <ButtonUtility color="tertiary" size="xs" icon={ArrowUp} tooltip="Subir" aria-label={`Subir ${rotulo.toLowerCase()} ${i + 1}`} isDisabled={i === 0} onPress={() => mover(i, -1)} />
                  <ButtonUtility color="tertiary" size="xs" icon={ArrowDown} tooltip="Descer" aria-label={`Descer ${rotulo.toLowerCase()} ${i + 1}`} isDisabled={i === itens.length - 1} onPress={() => mover(i, 1)} />
                </span>
              )}
              {!desativado && (
                <ButtonUtility color="tertiary" size="xs" icon={Trash01} tooltip="Remover" aria-label={`Remover ${rotulo.toLowerCase()} ${i + 1}`} onPress={() => onChange(itens.filter((_, j) => j !== i))} />
              )}
            </li>
          ))}
        </ol>
      )}
      {!desativado && <Button color="link-color" size="sm" iconLeading={Plus} className="mt-3" onPress={() => inserir(itens.length)}>{adicionar}</Button>}
    </div>
  );
}

function CriteriosEditor({ criterios, onChange, desativado }: { criterios: CriterioAceite[]; onChange: (c: CriterioAceite[]) => void; desativado?: boolean }) {
  const opcoes = VERIFICACOES.map((v) => ({ value: v.id, label: v.rotulo }));
  const mudar = (id: string, p: Partial<CriterioAceite>) => onChange(criterios.map((c) => (c.id === id ? { ...c, ...p } : c)));
  const adicionar = () => {
    const usadas = new Set(criterios.map((c) => c.verificacao));
    const livre = VERIFICACOES.find((v) => !usadas.has(v.id))?.id ?? 'classificacao_correta';
    const id = novoId();
    onChange([...criterios, { id, texto: '', verificacao: livre }]);
    window.setTimeout(() => document.getElementById(`crit-texto-${id}`)?.focus(), 30);
  };
  return (
    <div>
      {criterios.length > 0 && (
        <ol className="flex flex-col gap-3">
          {criterios.map((c, i) => (
            <li key={c.id} className="rounded-2xl bg-secondary p-3 sm:p-4">
              <div className="flex items-start gap-2">
                <span className="mt-7 hidden w-6 shrink-0 text-sm font-semibold text-tertiary sm:block" aria-hidden>{i + 1}.</span>
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <TextArea
                    id={`crit-texto-${c.id}`}
                    label="Critério"
                    rows={2}
                    placeholder="Ex.: Toda resposta é um JSON válido"
                    value={c.texto}
                    onChange={(t) => mudar(c.id, { texto: t })}
                    isDisabled={desativado}
                  />
                  <NativeSelect
                    label="Como verificar"
                    options={opcoes}
                    className="min-w-0"
                    selectClassName="w-full min-w-0 truncate pr-9"
                    value={c.verificacao}
                    onChange={(e) => mudar(c.id, { verificacao: e.target.value as TipoVerificacao })}
                    disabled={desativado}
                    aria-describedby={criterioNaoCombina(c.texto, c.verificacao) ? `crit-aviso-${c.id}` : undefined}
                  />
                  {criterioNaoCombina(c.texto, c.verificacao) && (
                    <p id={`crit-aviso-${c.id}`} className="-mt-1 flex items-start gap-2 text-sm text-warning-primary">
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>O texto deste critério parece não combinar com "{rotuloVerificacao(c.verificacao)}". Confira se escolheu a verificação certa.</span>
                    </p>
                  )}
                </div>
                {!desativado && (
                  <ButtonUtility color="tertiary" size="xs" icon={Trash01} tooltip="Remover" aria-label={`Remover critério ${i + 1}`} className="mt-7" onPress={() => onChange(criterios.filter((x) => x.id !== c.id))} />
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      {!desativado && <Button color="link-color" size="sm" iconLeading={Plus} className="mt-3" onPress={adicionar}>Adicionar critério</Button>}
    </div>
  );
}

const ORDEM: TipoCaso[] = ['aceite', 'oculto', 'adversarial'];

function ListaTestes({ casos, criterios, desatualizada }: { casos: CasoTeste[]; criterios: CriterioAceite[]; desatualizada: boolean }) {
  const ordenados = [...casos].sort((a, b) => ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo));
  const conta = (t: TipoCaso) => casos.filter((c) => c.tipo === t).length;
  return (
    <Card as="section" aria-labelledby="testes-h" className="p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="testes-h" className="text-lg font-bold text-primary">Testes gerados ({casos.length})</h2>
          <p className="mt-0.5 text-sm text-tertiary">Cada critério virou um ou mais casos de teste. A banca roda todos de uma vez.</p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Quantidade por tipo">
          {ORDEM.map((t) => <li key={t}><Badge type="pill-color" color={TIPO_CASO[t].cor} size="sm">{conta(t)} {TIPO_CASO[t].rotulo.toLowerCase()}</Badge></li>)}
        </ul>
      </div>
      {desatualizada && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-warning-primary px-3 py-2 text-sm text-warning-primary">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> Esta lista é do último envio. Envie de novo para atualizar.
        </p>
      )}
      <ul className="mt-5 flex flex-col divide-y divide-border-secondary">
        {ordenados.map((c) => {
          const crit = c.criterioId ? criterios.find((x) => x.id === c.criterioId) : undefined;
          return (
            <li key={c.id} className="grid gap-3 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-6">
              <div className="min-w-0">
                <Badge type="pill-color" color={TIPO_CASO[c.tipo].cor} size="sm">{TIPO_CASO[c.tipo].rotulo}</Badge>
                <p className="mt-2 text-sm text-secondary">
                  {crit ? <><span className="text-tertiary">Seu critério: </span>{crit.texto || rotuloVerificacao(crit.verificacao)}</> : <span className="text-tertiary">{TIPO_CASO[c.tipo].origem}</span>}
                </p>
                <p className="mt-1 text-xs text-tertiary">Verifica: {rotuloVerificacao(c.verificacao)}</p>
              </div>
              <div className="min-w-0">
                <p className="text-md font-semibold text-primary">{c.titulo}</p>
                {c.visivel ? (
                  <>
                    <p className="mt-1.5 rounded-xl bg-secondary px-3 py-2 text-sm text-secondary">“{c.entrada}”</p>
                    <p className="mt-1.5 text-sm text-tertiary"><span className="font-semibold text-secondary">Esperado:</span> {c.esperado}</p>
                  </>
                ) : (
                  <p className="mt-1.5 flex items-center gap-2 rounded-xl bg-secondary px-3 py-2 text-sm italic text-tertiary">
                    <EyeOff className="size-4 shrink-0" aria-hidden /> Chamado e resultado esperado aparecem depois da primeira banca.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function Especificacao() {
  const { entrega, setEntrega, salvarDepois, salvarAgora } = useEntrega();
  const { aviso } = useSessao();
  const navegar = useNavigate();
  const [spec, setSpec] = useState<Spec>(entrega.especificacao);
  const specRef = useRef(spec);
  const [alterada, setAlterada] = useState(Boolean(entrega.especificacaoEnviadaEm && entrega.especificacaoAlterada));
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [confirmarExemplo, setConfirmarExemplo] = useState(false);

  const enviada = !!entrega.especificacaoEnviadaEm;
  // Finalizada ou com prazo encerrado: a especificação fica só para consulta.
  const finalizada = entregaTravada(entrega);

  useEffect(() => { specRef.current = spec; }, [spec]);

  const atualizar = (p: Partial<Spec>) => {
    const nova = { ...specRef.current, ...p };
    specRef.current = nova;
    setSpec(nova);
    setErroEnvio(null);
    if (enviada) setAlterada(true);
    salvarDepois('especificacao', () => api.entregas.salvarEspecificacao(entrega.id, nova));
  };

  // Objetivo, entradas e saídas, passos e critérios seguem a regra do servidor para o envio.
  const partes = {
    objetivo: temTexto(spec.objetivo, 15),
    io: temTexto(spec.entradas, 15) && temTexto(spec.saidas, 15),
    regras: spec.regras.filter((r) => temTexto(r, 5)).length >= 1,
    etapas: spec.etapas.filter((r) => temTexto(r)).length >= 2,
    criterios: spec.criterios.length >= 2 && spec.criterios.every((c) => temTexto(c.texto, 10) && VERIFICACOES_VALIDAS.has(c.verificacao)),
    riscos: temTexto(spec.riscos, 20),
  };
  const feitas = Object.values(partes).filter(Boolean).length;
  const vazia = !spec.objetivo && !spec.entradas && !spec.saidas && spec.regras.length === 0 && spec.etapas.length === 0 && spec.criterios.length === 0 && !spec.riscos;

  const preencherExemplo = () => {
    setConfirmarExemplo(false);
    atualizar(exemplo(entrega.desafio));
    aviso('Exemplo parcial preenchido. Regras, riscos e os outros critérios ficam com você.');
  };

  const esperarSalvamento = async () => {
    await salvarAgora();
  };

  const enviar = async () => {
    // Confere tudo antes e mostra todas as faltas de uma vez.
    const f = faltas(specRef.current);
    if (f.length) {
      setErroEnvio(`Para enviar, complete: ${juntar(f)}.`);
      return;
    }
    setEnviando(true);
    setErroEnvio(null);
    try {
      await esperarSalvamento();
      await api.entregas.salvarEspecificacao(entrega.id, specRef.current);
      const nova = await api.entregas.enviarEspecificacao(entrega.id);
      setEntrega(nova);
      setAlterada(false);
      aviso(`Especificação enviada. ${nova.casos.length} testes gerados.`);
      window.setTimeout(() => document.getElementById('testes-h')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    } catch (e) {
      setErroEnvio(e instanceof ApiErro ? e.message : 'Não foi possível enviar. Tente de novo.');
    } finally {
      setEnviando(false);
    }
  };

  const irMontagem = () => navegar('../montagem');

  return (
    <div className="flex flex-col gap-6">
      <Card as="section" aria-labelledby="spec-h" className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary px-6 py-5">
          <div>
            <h2 id="spec-h" className="text-lg font-bold text-primary">Sua especificação</h2>
            <p className="text-sm text-tertiary" aria-live="polite">{feitas} de 6 partes preenchidas</p>
          </div>
          {!finalizada && (
            <Button color="secondary" size="sm" iconLeading={Stars02} onPress={() => (vazia ? preencherExemplo() : setConfirmarExemplo(true))}>Preencher exemplo</Button>
          )}
        </div>

        <fieldset disabled={finalizada} className="flex flex-col gap-8 px-4 py-7 sm:px-6">
          <legend className="sr-only">Partes da especificação</legend>
          <Parte n={1} id="p-objetivo" titulo="Qual é o objetivo do agente?" apoio="Que problema ele resolve, e para quem." feito={partes.objetivo}>
            <TextArea aria-labelledby="p-objetivo" rows={3} placeholder="Ex.: Classificar os chamados para que os graves sejam atendidos primeiro…" value={spec.objetivo} onChange={(v) => atualizar({ objetivo: v })} isDisabled={finalizada} />
          </Parte>
          <Parte n={2} id="p-io" titulo="O que entra e o que sai?" feito={partes.io}>
            <div className="grid gap-4 md:grid-cols-2">
              <TextArea label="Entradas" rows={4} placeholder="O texto do chamado, em que idioma, o que pode vir junto…" value={spec.entradas} onChange={(v) => atualizar({ entradas: v })} isDisabled={finalizada} />
              <TextArea label="Saídas" rows={4} placeholder="Os campos da resposta e os valores permitidos…" value={spec.saidas} onChange={(v) => atualizar({ saidas: v })} isDisabled={finalizada} hint="Liste os campos e os valores aceitos." />
            </div>
          </Parte>
          <Parte n={3} id="p-regras" titulo="Quais regras o agente precisa seguir?" apoio="Uma regra por linha. Enter cria a próxima." feito={partes.regras}>
            <ListaEditor idBase="regra" itens={spec.regras} onChange={(v) => atualizar({ regras: v })} rotulo="Regra" placeholder="Ex.: Usar só as categorias da lista" adicionar="Adicionar regra" desativado={finalizada} />
          </Parte>
          <Parte n={4} id="p-etapas" titulo="Em que passos o agente resolve o problema?"
            apoio="Quebre o problema em passos pequenos, em ordem. Isso é pensamento computacional. Cada passo vira uma etapa do agente na montagem."
            feito={partes.etapas}>
            <ListaEditor idBase="etapa" itens={spec.etapas} onChange={(v) => atualizar({ etapas: v })} rotulo="Passo" placeholder="Ex.: Mascarar dados pessoais" adicionar="Adicionar passo" ordenada desativado={finalizada} />
          </Parte>
          <Parte n={5} id="p-criterios" titulo="Como saber que funcionou?" apoio="Escreva critérios de aceite e diga como cada um será conferido. Cada critério vira pelo menos um caso de teste." feito={partes.criterios}>
            <CriteriosEditor criterios={spec.criterios} onChange={(c) => atualizar({ criterios: c })} desativado={finalizada} />
          </Parte>
          <Parte n={6} id="p-riscos" titulo="Quais riscos éticos e de segurança você prevê?" apoio="Dados pessoais, manipulação, viés, erro em caso grave." feito={partes.riscos}>
            <TextArea aria-labelledby="p-riscos" rows={3} placeholder="Ex.: Um CPF no texto do chamado chegar ao modelo…" value={spec.riscos} onChange={(v) => atualizar({ riscos: v })} isDisabled={finalizada} />
          </Parte>
        </fieldset>

        <div className="flex flex-col gap-4 rounded-b-[20px] border-t border-secondary bg-secondary px-4 py-5 sm:px-6">
          {erroEnvio && (
            <p role="alert" className="flex items-start gap-2 whitespace-pre-line rounded-xl bg-error-primary px-3 py-2 text-sm font-medium text-error-primary ring-1 ring-error_subtle">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> <span>{erroEnvio}</span>
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {finalizada ? (
              <p className="flex-1 text-md text-secondary">{entrega.finalizadaEm ? 'Entrega finalizada.' : 'O prazo terminou.'} A especificação fica aqui para consulta.</p>
            ) : !enviada ? (
              <>
                <p className="flex flex-1 items-center gap-2 text-md text-tertiary"><Lock01 className="size-4 shrink-0" aria-hidden /> A montagem abre depois do envio.</p>
                <Button size="lg" iconLeading={Send01} onPress={enviar} isLoading={enviando} showTextWhileLoading>Enviar especificação</Button>
              </>
            ) : alterada ? (
              <>
                <p className="flex-1 text-md text-secondary">Você mudou a especificação. Envie de novo para atualizar os testes.</p>
                <Button color="secondary" size="lg" iconTrailing={ArrowRight} onPress={irMontagem}>Montar o agente</Button>
                <Button size="lg" iconLeading={Send01} onPress={enviar} isLoading={enviando} showTextWhileLoading>Enviar de novo</Button>
              </>
            ) : (
              <>
                <p className="flex-1 text-md text-secondary"><strong className="font-semibold text-primary">Especificação enviada.</strong> {entrega.casos.length} testes gerados. Você ainda pode editar e enviar de novo.</p>
                <Button size="lg" iconTrailing={ArrowRight} onPress={irMontagem}>Montar o agente</Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {enviada && entrega.casos.length > 0 && (
        <ListaTestes casos={entrega.casos} criterios={entrega.especificacao.criterios.length ? entrega.especificacao.criterios : spec.criterios} desatualizada={alterada} />
      )}

      <ModalOverlay isOpen={confirmarExemplo} onOpenChange={setConfirmarExemplo} isDismissable>
        <Modal className="max-w-[440px]">
          <Dialog aria-label="Preencher exemplo">
            <div className="p-6">
              <FeaturedIcon icon={Stars02} color="brand" theme="light" size="lg" />
              <h2 className="mt-4 text-lg font-bold text-primary">Trocar pelo exemplo?</h2>
              <p className="mt-2 text-md text-tertiary">Objetivo, entradas, saídas, passos e critérios serão trocados por um exemplo parcial. Suas regras e riscos ficam como estão. O resto é com você.</p>
            </div>
            <div className="flex flex-col-reverse gap-3 p-6 pt-0 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={() => setConfirmarExemplo(false)}>Manter o meu texto</Button>
              <Button size="lg" onPress={preencherExemplo}>Usar o exemplo</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
