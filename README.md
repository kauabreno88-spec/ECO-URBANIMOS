# Guia Contábil CPC

Guia de consulta de lançamentos contábeis com base nos Pronunciamentos do CPC.

**Acesse:** https://kauabreno88-spec.github.io/ECO-URBANIMOS/

- Pesquise um assunto ("recebimento de cliente", "folha", "venda de lote") e veja o lançamento (D / C), a explicação, o exemplo e as normas.
- Escolha o **nicho** da empresa (loteamento, comércio, serviços, indústria, agro, saúde…) e o **regime** (Simples, Presumido, Real) para ver as variações do lançamento.
- Aba **Simulador**: monte um lançamento com contas a débito e a crédito; o guia explica o que cada conta é, pra que serve, mostra os razonetes, o efeito no ativo/passivo/PL/lucro e avisa se não fechou.
- Aba **Normas CPC**: resumo de cada pronunciamento, com os lançamentos ligados a ele.
- Funciona no celular: no Safari/Chrome use "Adicionar à tela de início" para abrir como app (funciona offline depois do primeiro acesso).

## Como adicionar ou corrigir lançamentos

Edite `dados/lancamentos.js`. Cada partida é um texto `"D Conta|GRUPO"` ou `"C Conta|GRUPO"`
(grupos: AC, ANC, PC, PNC, PL, REC, DED, CUS, DES, RF, DF, OR, OD, IR, RED, RPA, ARE).
Variações por nicho/regime ficam em `v: { loteamento: { x: "explicação", p: [...] } }`.
Normas ficam em `dados/cpcs.js`; o dicionário de contas do Simulador fica em `dados/contas.js`.

Depois de alterar, aumente o número em `?v=2` no `index.html` e no `sw.js` (e o nome do cache) para os celulares baixarem a versão nova.

> Material de consulta. Regras tributárias mudam: confira a norma vigente e o plano de contas da empresa.
