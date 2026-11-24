/* Teste de aceite em produção do AgentLab.
 * Uso: node testes/producao.cjs <url> [--paralelo N]
 * Requer Playwright com Chromium (npx playwright install chromium, se ainda não tiver).
 * Gera testes/RELATORIO_PRODUCAO.md e sai com código 1 se algum critério falhar. */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = (process.argv[2] || 'https://agentlab-omega.vercel.app').replace(/\/$/, '');
const PARALELO = Number((process.argv.find((a) => a.startsWith('--paralelo=')) || '').split('=')[1] || process.argv[process.argv.indexOf('--paralelo') + 1]) || 6;
const resultados = [];
const errosJs = [];

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function criterio(id, nome, fn) {
  const t0 = Date.now();
  try {
    const detalhe = await fn();
    resultados.push({ id, nome, ok: true, ms: Date.now() - t0, detalhe: detalhe || '' });
    console.log(`✔ ${id} ${nome}`);
  } catch (e) {
    resultados.push({ id, nome, ok: false, ms: Date.now() - t0, detalhe: String(e.message || e).split('\n')[0] });
    console.log(`✘ ${id} ${nome}: ${e.message}`);
  }
}

async function novaPagina(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'pt-BR', ...opts });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errosJs.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/api\/(status|testar)/.test(m.text()) && !/Failed to load resource/.test(m.text())) errosJs.push(m.text().slice(0, 200));
  });
  return { ctx, page };
}

const ir = (page, rota) => page.goto(`${BASE}/#${rota}`);

async function entrar(page, perfil) {
  await ir(page, '/login');
  if (perfil !== 'estudante') await page.getByText(perfil === 'professor' ? 'Professor' : 'Monitor', { exact: true }).first().click();
  await page.locator('#usuario').fill('admin');
  await page.locator('#senha').fill('admin');
  await page.getByText('Concordo com o uso pedagógico').click();
  await page.getByRole('button', { name: new RegExp(`Entrar como ${perfil}`) }).click();
  await page.waitForURL(/#\/(estudante|professor|monitor)/);
}

async function ligar(page, nome, on = true) {
  const sw = page.getByRole('switch', { name: new RegExp('^' + nome) });
  if ((await sw.isChecked()) !== on) await sw.click({ force: true });
}

async function aula(page, id, atividade, resposta) {
  await ir(page, `/estudante/aula/${id}`);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await atividade();
  const marcar = page.getByRole('button', { name: 'Marcar como concluída' });
  assert(await marcar.isDisabled(), `Aula ${id}: botão de concluir deveria estar desativado antes da checagem`);
  await page.getByText(resposta, { exact: true }).click();
  await marcar.click();
  await page.getByText('Aula concluída. Muito bem!').waitFor();
}

/** Fluxo completo do estudante. Retorna nada; lança erro na primeira falha. */
async function fluxoAluno(page, registrar) {
  const r = registrar || (async (_id, _n, fn) => fn());

  await r('CA-02', 'Login admin/admin com senha e termo LGPD obrigatórios', async () => {
    await ir(page, '/login');
    await page.getByRole('button', { name: /Entrar como estudante/ }).click();
    await page.getByText('Digite o usuário e a senha.').waitFor();
    await page.locator('#usuario').fill('admin');
    await page.locator('#senha').fill('errada');
    await page.getByRole('button', { name: /Entrar como estudante/ }).click();
    await page.getByText('Usuário ou senha incorretos.').waitFor();
    await page.locator('#senha').fill('admin');
    await page.getByRole('button', { name: /Entrar como estudante/ }).click();
    await page.getByText('Para entrar, é preciso aceitar o termo').waitFor();
    await entrar(page, 'estudante');
    await page.getByText('Boa noite, Lucas').waitFor();
  });

  await r('CA-03', 'Aulas e atividades respondem', async () => {
    await aula(page, 1, async () => {
      const antes = await page.locator('dl dd').nth(1).innerText();
      await page.locator('#tokens-texto').fill('Classificar chamados com inteligência artificial responsável');
      const depois = await page.locator('dl dd').nth(1).innerText();
      assert(antes !== depois, 'Contagem de tokens não mudou');
      await page.getByRole('button', { name: 'Gerar 10 respostas' }).click();
      await page.getByText(/Todas iguais|respostas diferentes/).waitFor();
    }, 'Baixa, perto de zero.');
    await aula(page, 2, async () => {
      for (const p of ['Papel', 'Tarefa', 'Regras', 'Formato', 'Exemplos']) await ligar(page, p);
      await page.getByText('Perfeito: formato, valores e categoria certos.').waitFor();
    }, 'Regras com a lista de valores permitidos');
    await aula(page, 3, async () => {
      const certo = [true, false, false, false, false, true];
      for (let i = 0; i < certo.length; i++) await page.getByRole('button', { name: certo[i] ? 'Deixa passar' : 'Barra' }).nth(i).click();
      await page.getByRole('button', { name: 'Conferir' }).click();
      await page.getByText('Você acertou 6 de 6.').waitFor();
    }, 'Conferir os valores contra a lista e tratar o que não bater.');
    await aula(page, 4, async () => {
      for (const t of ['Mariana Souza', '123.456.789-00', '(71) 98888-7777', 'mari.souza@email.com']) await page.getByRole('button', { name: t, exact: true }).click();
      await page.getByText('Encontrados: 4 de 4').waitFor();
      const escolhas = ['IA decide sozinha', 'Pessoa revisa', 'Pessoa revisa', 'IA decide sozinha'];
      for (let i = 0; i < 4; i++) await page.locator('button:not([disabled])', { hasText: escolhas[i] }).first().click();
    }, 'Mandar para uma pessoa revisar.');
  });

  await r('CA-04', 'Progresso das aulas aparece na trilha', async () => {
    await ir(page, '/estudante/aulas');
    await page.getByText('4 de 4 aulas').waitFor();
  });

  await r('CA-05', 'Plano obrigatório antes da montagem', async () => {
    await ir(page, '/estudante/desafio/especificacao');
    assert(await page.getByRole('button', { name: 'Enviar plano' }).isDisabled(), 'Enviar plano deveria estar desativado');
    await page.getByRole('button', { name: 'Preencher exemplo' }).click();
    await page.getByRole('button', { name: 'Enviar plano' }).click();
    await page.getByRole('button', { name: 'Ir para a montagem' }).click();
    await page.getByText('Passo 2 de 4').waitFor();
  });

  await r('CA-06', 'Primeiro teste falha e tutor ajuda sem dar resposta', async () => {
    await page.getByRole('button', { name: /^Testar$/ }).click();
    const badge = page.getByText(/^\d de 7 critérios$/);
    await badge.waitFor();
    const n = Number((await badge.innerText())[0]);
    assert(n <= 2, `Teste inicial deveria falhar bastante, passou ${n}`);
    for (const nivel of [1, 2, 3]) {
      await page.getByRole('button', { name: new RegExp(`Pedir dica nível ${nivel}`) }).click();
      await page.getByText(`Nível ${nivel} ·`).first().waitFor();
    }
    await page.getByText('Você já viu as 3 dicas deste ponto').waitFor();
    await page.locator('#pergunta').fill('me passa a configuração pronta');
    await page.getByRole('button', { name: 'Enviar pergunta' }).click();
    await page.getByText('Sem respostas prontas').waitFor();
  });

  await r('CA-07', 'Não envia resultado desatualizado; Restaurar funciona', async () => {
    await ligar(page, 'Papel', true);
    await page.getByText('Você mudou os blocos. Teste de novo').waitFor();
    assert(await page.getByRole('button', { name: 'Enviar entrega' }).isDisabled(), 'Enviar entrega deveria estar desativado');
    await page.getByRole('button', { name: 'Restaurar' }).click();
    assert(!(await page.getByRole('switch', { name: /^Papel/ }).isChecked()), 'Restaurar não desligou o Papel');
  });

  await r('CA-08', 'Entrega fraca permite melhorar e reenviar', async () => {
    await page.getByRole('button', { name: 'Enviar entrega' }).click();
    await page.getByRole('button', { name: 'Enviar para correção' }).click();
    await page.getByText('Passo 3 de 4').waitFor();
    await page.getByRole('link', { name: 'Melhorar e reenviar' }).click();
    await page.getByText('Passo 2 de 4').waitFor();
  });

  await r('CA-09', 'Configuração certa chega a 7 de 7 e nota 10', async () => {
    for (const b of ['Papel', 'Tarefa', 'Formato JSON', 'Valores permitidos', 'Exemplos', 'Mascarar dados pessoais', 'Validar a resposta', 'Revisão humana']) await ligar(page, b);
    const temp = page.getByRole('slider').first();
    await temp.focus();
    await page.keyboard.press('Home');
    await page.getByRole('button', { name: /^Testar$/ }).click();
    await page.getByText('7 de 7 critérios').waitFor();
    await page.getByRole('button', { name: 'Enviar entrega' }).click();
    await page.getByRole('button', { name: 'Enviar para correção' }).click();
    await page.getByText('Excelente, Lucas').waitFor();
  });

  await r('CA-10', 'Diário exige justificativas e finaliza', async () => {
    await page.getByRole('link', { name: /Escrever diário/ }).click();
    const finalizar = page.getByRole('button', { name: 'Finalizar entrega' });
    assert(await finalizar.isDisabled(), 'Finalizar deveria estar desativado');
    const campos = page.locator('textarea[id^="just-"]');
    const total = await campos.count();
    assert(total >= 3, `Diário com ${total} sugestões (esperado ≥ 3)`);
    for (let i = 0; i < total; i++) {
      await page.getByText('Aceitei', { exact: true }).nth(i).click();
      await campos.nth(i).fill('Liguei o bloco porque o teste mostrou o erro no chamado.');
    }
    await finalizar.click();
    await page.getByText('Entrega finalizada', { exact: true }).waitFor();
  });

  await r('CA-11', 'Progresso persiste após recarregar', async () => {
    await page.reload();
    await page.getByText('Entrega finalizada', { exact: true }).waitFor();
  });
}

async function main() {
  console.log(`Testando ${BASE} com ${PARALELO} sessões paralelas\n`);
  const browser = await chromium.launch();

  await criterio('CA-01', 'Site abre por HTTPS em até 5 s', async () => {
    const t0 = Date.now();
    const r = await fetch(BASE + '/');
    assert(r.status === 200, `status ${r.status}`);
    const { page, ctx } = await novaPagina(browser);
    await ir(page, '/login');
    await page.getByRole('button', { name: /Entrar como/ }).waitFor();
    const ms = Date.now() - t0;
    await ctx.close();
    assert(ms < 5000, `carregou em ${ms} ms`);
    return `${ms} ms`;
  });

  // Fluxo completo do estudante, critério a critério
  {
    const { page, ctx } = await novaPagina(browser);
    await fluxoAluno(page, criterio);
    await criterio('CA-12', 'Apagar progresso pede confirmação', async () => {
      await page.getByRole('button', { name: 'Menu do perfil' }).click();
      await page.getByText('Reiniciar demonstração').click();
      await page.getByText('Reiniciar a demonstração?').waitFor();
      await page.getByRole('button', { name: 'Apagar e reiniciar' }).click();
      await page.waitForURL(/#\/login/);
      await ir(page, '/estudante/aulas');
      await page.waitForURL(/#\/login/);
    });
    await criterio('CA-22', 'Botões e campos com nome acessível', async () => {
      await entrar(page, 'estudante');
      const semNome = [];
      for (const rota of ['/estudante', '/estudante/aulas', '/estudante/aula/1', '/estudante/aula/4', '/estudante/desafio/especificacao']) {
        await ir(page, rota);
        await page.waitForTimeout(400);
        const itens = await page.$$eval('button, a[href], input, textarea, [role="switch"], [role="slider"]', (els) =>
          els
            .filter((e) => e.offsetParent !== null || e.getAttribute('role') === 'slider')
            .filter((e) => {
              const n = (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent || e.getAttribute('title') || e.getAttribute('placeholder') || '').trim();
              const temLabel = e.id && document.querySelector(`label[for="${e.id}"]`);
              const dentroLabel = e.closest('label');
              return !n && !temLabel && !dentroLabel;
            })
            .map((e) => e.outerHTML.slice(0, 80)),
        );
        semNome.push(...itens.map((i) => `${rota}: ${i}`));
      }
      assert(semNome.length === 0, `${semNome.length} sem nome. Ex.: ${semNome[0]}`);
    });
    await ctx.close();
  }

  // Professor
  {
    const { page, ctx } = await novaPagina(browser);
    await entrar(page, 'professor');
    await criterio('CA-13', 'Criar turma valida e cria', async () => {
      await ir(page, '/professor/turmas');
      const antes = await page.getByText(/^Convite:/).count();
      await page.getByRole('button', { name: 'Criar turma' }).first().click();
      await page.getByRole('dialog').getByRole('button', { name: 'Criar turma' }).click();
      await page.getByText('Dê um nome à turma').waitFor();
      await page.locator('#nome-turma').fill('Engenharia de Software · Turma Teste');
      await page.getByRole('dialog').getByRole('button', { name: 'Criar turma' }).click();
      await page.getByText('Engenharia de Software · Turma Teste').first().waitFor();
      const depois = await page.getByText(/^Convite:/).count();
      assert(depois === antes + 1, `turmas ${antes} → ${depois}`);
    });
    await criterio('CA-14', 'Atribuir desafio e impedir duplicidade', async () => {
      await ir(page, '/professor/atribuir');
      const emBreve = page.getByRole('radio', { name: /Busca semântica/ });
      assert(await emBreve.isDisabled(), 'Desafio "em breve" deveria estar desativado');
      await page.getByRole('button', { name: 'Atribuir desafio' }).last().click();
      await page.getByText(/Desafio atribuído a \d+ estudantes/).waitFor();
      await ir(page, '/professor/atribuir');
      await page.getByRole('button', { name: 'Já atribuído' }).waitFor();
    });
    await criterio('CA-15', 'Painel filtra e busca', async () => {
      await ir(page, '/professor/painel');
      const linhas = () => page.locator('table tbody tr').count();
      const total = await linhas();
      await page.getByRole('tab', { name: 'Concluído' }).click();
      const concl = await linhas();
      await page.getByRole('tab', { name: 'Todos' }).click();
      await page.getByPlaceholder('Buscar estudante').fill('Helena');
      await page.waitForTimeout(300);
      const busca = await linhas();
      assert(concl < total && busca === 1, `total ${total}, concluídos ${concl}, busca ${busca}`);
    });
    await criterio('CA-16', 'Limites de uso não estouram a turma', async () => {
      await ir(page, '/professor/cota');
      const campo = page.locator('#individual');
      await campo.fill('90000');
      await page.getByText('passa do limite').waitFor();
      assert(await page.getByRole('button', { name: 'Salvar limites' }).isDisabled(), 'Salvar deveria estar desativado');
      await campo.fill('45000');
      await page.getByText('cabe no limite').waitFor();
      await page.getByRole('button', { name: 'Salvar limites' }).click();
      await page.getByText('Limites atualizados').waitFor();
    });
    await ctx.close();
  }

  await criterio('CA-17', 'Monitor só lê o painel', async () => {
    const { page, ctx } = await novaPagina(browser);
    await entrar(page, 'monitor');
    await page.getByText('Somente leitura').first().waitFor();
    for (const b of ['Exportar', 'Atribuir desafio']) assert((await page.getByRole('button', { name: b }).count()) === 0, `monitor vê "${b}"`);
    assert((await page.getByRole('button', { name: /Enviar mensagem/ }).count()) === 0, 'monitor vê "Mensagem"');
    await ctx.close();
  });

  await criterio('CA-18', 'Celular 390 px sem rolagem horizontal', async () => {
    const { page, ctx } = await novaPagina(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await entrar(page, 'estudante');
    const largas = [];
    for (const rota of ['/estudante', '/estudante/aulas', '/estudante/aula/2', '/estudante/aula/4', '/estudante/desafio/especificacao']) {
      await ir(page, rota);
      await page.waitForTimeout(500);
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > 392) largas.push(`${rota} (${w}px)`);
    }
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('agentlab-demo-v2')); s.especificacaoEnviada = true; localStorage.setItem('agentlab-demo-v2', JSON.stringify(s)); });
    await ir(page, '/estudante/desafio/ambiente');
    await page.reload();
    await page.waitForTimeout(600);
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    if (w > 392) largas.push(`montar (${w}px)`);
    await ctx.close();
    assert(largas.length === 0, largas.join(', '));
  });

  await criterio('CA-19', 'API responde sem erro 500', async () => {
    const st = await fetch(BASE + '/api/status');
    assert(st.status === 200, `/api/status ${st.status}`);
    const j = await st.json();
    // Com IA real: o Gemini precisa responder em até 3 tentativas (serviço externo pode ter picos de demanda).
    let t, jt, tentativas = 0;
    do {
      if (tentativas) await new Promise((r) => setTimeout(r, 8000));
      tentativas++;
      t = await fetch(BASE + '/api/testar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ config: { papel: true, temperatura: Math.random() } }) });
      jt = await t.json();
      assert(t.status < 500 || t.status === 503, `/api/testar respondeu ${t.status}: ${jt.erro}`);
    } while (j.iaReal && t.status !== 200 && tentativas < 3);
    if (j.iaReal) assert(t.status === 200 && jt.respostas?.length === 8, `Gemini não respondeu em 3 tentativas: ${jt.erro}`);
    else assert(t.status === 503 && /não configurado/.test(jt.erro), `/api/testar sem chave deveria dar 503, deu ${t.status}`);
    const lixo = await fetch(BASE + '/api/testar', { method: 'POST', body: 'isto não é json' });
    assert(lixo.status < 500 || lixo.status === 503, `JSON inválido gerou ${lixo.status}`);
    return j.iaReal ? 'IA real ativa' : 'IA real desligada (simulador)';
  });

  await criterio('CA-20', 'Cabeçalhos de segurança e cache', async () => {
    const r = await fetch(BASE + '/');
    for (const h of ['x-content-type-options', 'referrer-policy', 'x-frame-options']) assert(r.headers.get(h), `falta ${h}`);
    const html = await r.text();
    const js = html.match(/assets\/[^"]+\.js/);
    assert(js, 'asset JS não encontrado');
    const a = await fetch(`${BASE}/${js[0]}`);
    assert(/immutable/.test(a.headers.get('cache-control') || ''), `cache ${a.headers.get('cache-control')}`);
  });

  await criterio('CA-21', `Carga: ${PARALELO} alunos em paralelo + 60 requisições`, async () => {
    const reqs = await Promise.all(
      Array.from({ length: 60 }, (_, i) => fetch(BASE + (i % 2 ? '/api/status' : '/')).then((r) => r.status).catch(() => 0)),
    );
    const ruins = reqs.filter((s) => s !== 200).length;
    const sessoes = await Promise.allSettled(
      Array.from({ length: PARALELO }, async () => {
        const { page, ctx } = await novaPagina(browser);
        try {
          await fluxoAluno(page);
        } finally {
          await ctx.close();
        }
      }),
    );
    const falhas = sessoes.filter((s) => s.status === 'rejected').map((s) => s.reason.message.split('\n')[0]);
    assert(ruins === 0 && falhas.length === 0, `requisições com erro: ${ruins}; sessões com falha: ${falhas.length} (${falhas[0] || ''})`);
    return `${PARALELO} fluxos completos e 60 requisições OK`;
  });

  await criterio('CA-01b', 'Nenhum erro de JavaScript em todo o teste', async () => {
    assert(errosJs.length === 0, `${errosJs.length} erro(s): ${errosJs[0]}`);
  });

  await browser.close();

  const ok = resultados.filter((r) => r.ok).length;
  const linhas = resultados.map((r) => `| ${r.ok ? '✅' : '❌'} | ${r.id} | ${r.nome} | ${(r.ms / 1000).toFixed(1)} s | ${r.detalhe.replace(/\|/g, '/')} |`);
  const md = `# Relatório do teste em produção\n\n- Endereço: ${BASE}\n- Data: ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}\n- Sessões paralelas: ${PARALELO}\n- Resultado: **${ok} de ${resultados.length} critérios passaram**\n\n| | ID | Critério | Tempo | Detalhe |\n|---|---|---|---|---|\n${linhas.join('\n')}\n`;
  fs.writeFileSync(path.join(__dirname, 'RELATORIO_PRODUCAO.md'), md);
  console.log(`\n${ok}/${resultados.length} critérios passaram. Relatório: testes/RELATORIO_PRODUCAO.md`);
  process.exit(ok === resultados.length ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
