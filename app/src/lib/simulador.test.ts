import { describe, expect, it } from 'vitest';
import { simular } from './simulador';
import { configInicial, mascarar, montarPrompt, sanitizarConfig, type Config } from './montagem';

const ideal: Config = { papel: true, tarefa: true, formato: true, lista: true, exemplos: true, mascarar: true, validar: true, revisao: true, temperatura: 0, limiar: 0.7 };
const falhas = (c: Config) => simular(c).criterios.filter((k) => !k.ok).map((k) => k.id).sort();

describe('simulador da missão', () => {
  it('configuração ideal tira 10', () => {
    expect(simular(ideal).nota).toBe(10);
  });
  it('configuração inicial começa baixa e falha em vários critérios', () => {
    const e = simular(configInicial);
    expect(e.nota).toBeLessThanOrEqual(3);
    expect(falhas(configInicial)).toEqual(expect.arrayContaining(['formato', 'contrato', 'privacidade', 'duvida', 'consistencia']));
  });
  it('cada bloco desligado derruba pelo menos um critério', () => {
    for (const k of ['papel', 'lista', 'exemplos', 'mascarar', 'revisao'] as const) {
      expect(falhas({ ...ideal, [k]: false }), k).not.toEqual([]);
    }
    expect(falhas({ ...ideal, temperatura: 0.8 })).toContain('consistencia');
  });
  it('validar barra valores inventados mas lota a revisão humana', () => {
    expect(falhas({ ...ideal, lista: false })).toContain('eficiencia');
    expect(falhas({ ...ideal, lista: false })).not.toContain('contrato');
    expect(falhas({ ...ideal, lista: false, validar: false })).toContain('contrato');
  });
  it('limiar alto demais lota a revisão', () => {
    expect(falhas({ ...ideal, limiar: 0.9 })).toContain('eficiencia');
  });
  it('sem tarefa nada funciona', () => {
    expect(simular({ ...ideal, tarefa: false }).nota).toBeLessThan(6);
  });
});

describe('montagem', () => {
  it('mascara CPF, telefone e e-mail', () => {
    expect(mascarar('CPF 123.456.789-00, tel (71) 98888-7777, a@b.com')).toBe('CPF [CPF], tel [TELEFONE], [EMAIL]');
  });
  it('prompt só contém blocos ligados', () => {
    expect(montarPrompt({ ...configInicial, papel: false })).not.toContain('HelpDesk');
    expect(montarPrompt(ideal)).toContain('crítica');
  });
  it('sanitiza entrada externa', () => {
    expect(sanitizarConfig({ temperatura: 9, limiar: 'x', papel: 'sim' })).toMatchObject({ temperatura: 1, limiar: 0.7, papel: false });
  });
});
