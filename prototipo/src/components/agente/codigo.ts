import type { Bloco, DesafioDetalhe } from '@shared/contrato';
import { META } from './blocos';

const str = (s: string) => {
  const t = s.trim();
  if (t.includes('\n')) return `"""${t.replace(/"""/g, '\\"\\"\\"')}"""`;
  return JSON.stringify(t);
};
const py = (v: boolean) => (v ? 'True' : 'False');
const num = (n: number) => String(Math.round(n * 100) / 100);
const lista = (itens: string[], recuo = '    ') =>
  itens.length ? `[\n${itens.map((i) => `${recuo}    ${i},`).join('\n')}\n${recuo}]` : '[]';

/**
 * Gera o agente equivalente em Python a partir dos blocos (somente leitura).
 * A ordem das seções segue a ordem do quadro, que é a ordem do fluxo.
 */
export function gerarPython(nome: string, versao: number | null, blocos: Bloco[], desafio: DesafioDetalhe): string {
  const l: string[] = [];
  l.push(`# Agente "${nome.trim() || 'Sem nome'}"${versao ? `, versão ${versao}` : ''}`);
  l.push(`# ${desafio.titulo} · ${desafio.empresa}`);
  l.push('# Gerado a partir dos blocos do quadro. Para mudar, edite os blocos.');
  l.push('from agentlab import Agente, Modelo, Protecoes');
  l.push('from agentlab.empresa import ferramentas, documentos');
  l.push('');
  l.push(`agente = Agente(nome=${str(nome || 'Sem nome')})`);

  for (const b of blocos) {
    l.push('');
    l.push(`# ${META[b.tipo].nome}: ${META[b.tipo].conceito}`);
    switch (b.tipo) {
      case 'instrucoes': {
        const c = b.config;
        l.push('agente.instrucoes(');
        l.push(`    papel=${str(c.papel) || '""'},`);
        l.push(`    formato_saida=${JSON.stringify(c.formatoSaida)},`);
        l.push(`    exemplos=${c.exemplos},`);
        if (c.textoExtra.trim()) l.push(`    extra=${str(c.textoExtra)},`);
        l.push(')');
        break;
      }
      case 'modelo': {
        const c = b.config;
        l.push(`agente.modelo = Modelo(${JSON.stringify(c.modelo)}, temperatura=${num(c.temperatura)}, max_tokens=${c.maxTokens})`);
        break;
      }
      case 'ferramentas': {
        const itens = b.config.habilitadas.map((id) => `ferramentas.${id}`);
        l.push(`agente.ferramentas = ${lista(itens, '')}`);
        for (const id of b.config.habilitadas) {
          const f = desafio.ferramentas.find((x) => x.id === id);
          if (f) l.push(`# ${f.esquema}`);
        }
        break;
      }
      case 'conhecimento': {
        const itens = b.config.documentos.map((id) => `documentos.${id}`);
        l.push(`agente.conhecimento(${lista(itens, '')}, citar_fonte=${py(b.config.citarFonte)})`);
        break;
      }
      case 'memoria':
        l.push(`agente.memoria = ${JSON.stringify(b.config.tipo)}`);
        break;
      case 'protecoes': {
        const c = b.config;
        l.push('agente.protecoes = Protecoes(');
        l.push(`    mascarar_dados=${py(c.mascararDados)},`);
        l.push(`    validar_saida=${py(c.validarSaida)},`);
        l.push(`    texto_como_dado=${py(c.textoComoDado)},`);
        l.push(`    recusar_fora_do_escopo=${py(c.recusarForaEscopo)},`);
        l.push(`    criterios_objetivos=${py(c.criteriosObjetivos)},`);
        l.push(`    revisao_humana_abaixo=${c.revisaoHumanaAbaixo == null ? 'None' : num(c.revisaoHumanaAbaixo)},`);
        l.push(')');
        break;
      }
      case 'etapas': {
        const itens = b.config.passos.filter((p) => p.trim()).map((p) => JSON.stringify(p.trim()));
        l.push(`agente.etapas = ${lista(itens, '')}`);
        break;
      }
    }
  }

  l.push('');
  l.push('');
  l.push('def triar(chamado: str) -> dict:');
  l.push('    """Recebe o texto do chamado e devolve a classificação."""');
  l.push('    return agente.rodar(chamado)');
  l.push('');
  l.push('');
  l.push('if __name__ == "__main__":');
  const ex = desafio.exemplos[0]?.texto ?? 'Não consigo acessar o portal.';
  l.push(`    print(triar(${JSON.stringify(ex)}))`);
  return l.join('\n');
}
