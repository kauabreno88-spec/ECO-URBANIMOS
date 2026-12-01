/* Guia Contábil CPC — base de lançamentos
   Formato de cada partida: "D Conta|GRUPO" ou "C Conta|GRUPO"
   p  = partidas (lançamento de uma etapa)      e = etapas [{n:"nome", p:[...]}]
   k  = palavras de busca / sinônimos            x = explicação
   v  = variações por nicho ou regime {id:{x, p|e}}
   so = lançamento que só existe para esses nichos */

window.NICHOS = [
  { id: "geral",        nome: "Todos os nichos",           ic: "◎" },
  { id: "comercio",     nome: "Comércio / varejo",         ic: "🛒" },
  { id: "servicos",     nome: "Prestação de serviços",     ic: "🧾" },
  { id: "industria",    nome: "Indústria",                 ic: "🏭" },
  { id: "loteamento",   nome: "Loteamento / urbanismo",    ic: "🗺️" },
  { id: "incorporacao", nome: "Incorporação imobiliária",  ic: "🏢" },
  { id: "construcao",   nome: "Construtora (empreitada)",  ic: "🏗️" },
  { id: "agro",         nome: "Agronegócio",               ic: "🌾" },
  { id: "saude",        nome: "Saúde / clínicas",          ic: "🩺" },
  { id: "tecnologia",   nome: "Tecnologia / SaaS",         ic: "💻" },
  { id: "alimentacao",  nome: "Restaurantes / alimentação",ic: "🍽️" },
  { id: "transporte",   nome: "Transporte / logística",    ic: "🚚" },
  { id: "imobiliaria",  nome: "Locação / holding imobiliária", ic: "🏠" },
  { id: "terceiro",     nome: "Terceiro setor (ONG)",      ic: "🤝" }
];

window.REGIMES = [
  { id: "todos",     nome: "Qualquer regime" },
  { id: "simples",   nome: "Simples Nacional" },
  { id: "presumido", nome: "Lucro Presumido" },
  { id: "real",      nome: "Lucro Real" }
];

window.GRUPOS = {
  AC: "Ativo circulante", ANC: "Ativo não circulante", RED: "Redutora do ativo",
  PC: "Passivo circulante", PNC: "Passivo não circulante", RPA: "Redutora do passivo",
  PL: "Patrimônio líquido", REC: "Receita", DED: "Dedução da receita", CUS: "Custo",
  DES: "Despesa", RF: "Receita financeira", DF: "Despesa financeira",
  OR: "Outras receitas", OD: "Outras despesas", IR: "Tributos sobre o lucro", ARE: "Apuração do resultado"
};

window.CATEGORIAS = [
  { id: "caixa",  nome: "Caixa e bancos" },
  { id: "receb",  nome: "Recebimentos" },
  { id: "pag",    nome: "Pagamentos e despesas" },
  { id: "vendas", nome: "Vendas e receitas" },
  { id: "compras",nome: "Compras e estoques" },
  { id: "trib",   nome: "Tributos" },
  { id: "folha",  nome: "Folha e pessoal" },
  { id: "imob",   nome: "Imobilizado e intangível" },
  { id: "emp",    nome: "Empréstimos e financiamentos" },
  { id: "arr",    nome: "Aluguel e arrendamento" },
  { id: "prov",   nome: "Provisões e perdas" },
  { id: "pl",     nome: "Sócios e patrimônio líquido" },
  { id: "lucro",  nome: "IRPJ/CSLL e encerramento" },
  { id: "invest", nome: "Investimentos e câmbio" }
];

window.LANC = [

/* ============ CAIXA E BANCOS ============ */
{ id: "deposito-caixa-banco", c: "caixa", t: "Depósito do caixa (dinheiro) no banco",
  k: "deposito dinheiro especie caixa banco depositar",
  p: ["D Bancos conta movimento|AC", "C Caixa|AC"],
  x: "Só troca dinheiro de lugar dentro do ativo. Não afeta o resultado.", cpc: ["CPC 03"] },

{ id: "saque-banco", c: "caixa", t: "Saque no banco para o caixa",
  k: "saque sacar retirada banco dinheiro caixa",
  p: ["D Caixa|AC", "C Bancos conta movimento|AC"],
  x: "Movimentação entre contas do disponível. Se o saque foi para o sócio usar, NÃO é caixa da empresa: veja “Retirada do sócio”.", cpc: ["CPC 03"] },

{ id: "transferencia-contas", c: "caixa", t: "Transferência entre contas bancárias da empresa",
  k: "transferencia ted pix entre contas mesma titularidade banco",
  p: ["D Banco que recebeu|AC", "C Banco que enviou|AC"],
  x: "Use contas separadas por banco no plano de contas para conciliar cada extrato.", cpc: ["CPC 03"] },

{ id: "tarifas-bancarias", c: "caixa", t: "Tarifas bancárias / pacote de serviços / taxa de boleto",
  k: "tarifa bancaria taxa banco pacote servicos boleto ted manutencao conta",
  p: ["D Despesas bancárias|DF", "C Bancos conta movimento|AC"],
  x: "Tarifas são despesas financeiras (ou administrativas, conforme política da empresa). Lance pelo extrato, na data do débito." },

{ id: "aplicacao-financeira", c: "caixa", t: "Aplicação financeira (CDB, fundo, poupança)",
  k: "aplicacao investimento cdb fundo poupanca aplicar resgate",
  e: [
    { n: "Aplicação", p: ["D Aplicações financeiras|AC", "C Bancos conta movimento|AC"] },
    { n: "Resgate", p: ["D Bancos conta movimento|AC", "C Aplicações financeiras|AC"] }
  ],
  x: "Aplicações de liquidez imediata e risco insignificante (até ~90 dias) são “equivalentes de caixa” na DFC. Prazos maiores ficam como aplicações (CPC 48: custo amortizado ou valor justo, conforme o modelo de negócio).",
  cpc: ["CPC 03", "CPC 48"] },

{ id: "rendimento-aplicacao", c: "caixa", t: "Rendimento de aplicação financeira",
  k: "rendimento juros aplicacao cdb fundo receita financeira irrf resgate",
  e: [
    { n: "Rendimento do mês", p: ["D Aplicações financeiras|AC", "C Receitas financeiras – rendimentos|RF"] },
    { n: "IRRF no resgate", p: ["D IRRF sobre aplicações a compensar|AC", "C Aplicações financeiras|AC"] }
  ],
  x: "Reconheça o rendimento por competência (mensal), não só no resgate. O IRRF retido é antecipação: no Lucro Real/Presumido compensa com o IRPJ devido.",
  cpc: ["CPC 48"],
  v: { simples: { x: "No Simples o IRRF sobre aplicações é definitivo (não compensa). Lance: D Despesa com IRRF sobre aplicações / C Aplicações financeiras." } } },

{ id: "credito-nao-identificado", c: "caixa", t: "Crédito no extrato sem identificação (Pix/TED desconhecido)",
  k: "pix nao identificado deposito desconhecido credito extrato conciliacao",
  p: ["D Bancos conta movimento|AC", "C Valores a identificar|PC"],
  x: "Nunca jogue direto em receita. Deixe em conta transitória e, quando descobrir a origem, baixe: D Valores a identificar / C Clientes (ou a conta correta)." },

{ id: "quebra-caixa", c: "caixa", t: "Falta ou sobra de caixa",
  k: "quebra caixa falta sobra diferenca caixa",
  e: [
    { n: "Falta (sem responsável)", p: ["D Perdas com quebra de caixa|OD", "C Caixa|AC"] },
    { n: "Falta cobrada do funcionário", p: ["D Contas a receber de funcionários|AC", "C Caixa|AC"] },
    { n: "Sobra", p: ["D Caixa|AC", "C Outras receitas – sobras de caixa|OR"] }
  ],
  x: "Antes de lançar, investigue: quase sempre é venda ou pagamento não registrado." },

{ id: "adiantamento-viagem", c: "caixa", t: "Adiantamento para viagem e prestação de contas",
  k: "viagem adiantamento prestacao contas diaria funcionario reembolso",
  e: [
    { n: "Entrega do adiantamento", p: ["D Adiantamento para viagens|AC", "C Bancos conta movimento|AC"] },
    { n: "Prestação de contas", p: ["D Despesas de viagem|DES", "C Adiantamento para viagens|AC"] },
    { n: "Devolução da sobra", p: ["D Bancos conta movimento|AC", "C Adiantamento para viagens|AC"] }
  ],
  x: "A despesa só nasce quando chegam os comprovantes (competência)." },

/* ============ RECEBIMENTOS ============ */
{ id: "recebimento-cliente", c: "receb", t: "Recebimento de cliente (boleto, Pix, TED, duplicata)",
  k: "recebimento receber recebi cliente duplicata boleto pix ted pagamento do cliente baixa contas a receber",
  p: ["D Bancos conta movimento|AC", "C Clientes (duplicatas a receber)|AC"],
  x: "A receita já foi reconhecida quando a nota foi emitida. No recebimento você só troca um ativo (direito de receber) por outro (dinheiro): NÃO é receita de novo.",
  cpc: ["CPC 48", "CPC 03"],
  ex: "Cliente pagou boleto de R$ 1.000 → D Bancos 1.000 / C Clientes 1.000.",
  v: {
    servicos: { x: "Se o tomador reteve tributos na nota, entra no banco só o líquido. O restante vira crédito a compensar (veja “Impostos retidos pelo cliente”).",
      p: ["D Bancos conta movimento (líquido)|AC", "D IRRF retido a compensar|AC", "D PIS/Cofins/CSLL retidos a compensar|AC", "D ISS a recolher (retido pelo tomador)|PC", "C Clientes (valor bruto)|AC"] },
    comercio: { x: "Venda no cartão: o dinheiro vem da administradora, já descontada a taxa.",
      p: ["D Bancos conta movimento|AC", "D Despesas com taxas de cartão|DES", "C Cartões a receber (administradoras)|AC"] },
    loteamento: { x: "Parcela de lote: baixe o principal e reconheça juros/correção do período como receita financeira (se ainda não apropriados).",
      p: ["D Bancos conta movimento|AC", "C Clientes por venda de lotes – CP|AC", "C Receitas financeiras – juros e atualização monetária|RF"] },
    incorporacao: { x: "Parcela de unidade: baixe Clientes por incorporação. Se o valor recebido supera a receita reconhecida pelo POC, a diferença fica em Adiantamento de clientes.",
      p: ["D Bancos conta movimento|AC", "C Clientes por incorporação de imóveis|AC"] },
    saude: { x: "Convênio paga com glosa: a glosa reduz a receita (contraprestação variável – CPC 47).",
      p: ["D Bancos conta movimento|AC", "D Glosas de convênios|DED", "C Convênios a receber|AC"] },
    imobiliaria: { p: ["D Bancos conta movimento|AC", "C Aluguéis a receber|AC"], x: "Recebimento de aluguel já reconhecido no mês de competência." },
    construcao: { x: "Medição paga com retenção de INSS (11%) e caução contratual.",
      p: ["D Bancos conta movimento|AC", "D INSS retido a compensar|AC", "D Retenções contratuais a receber|AC", "C Clientes – medições faturadas|AC"] },
    alimentacao: { x: "Repasse de aplicativo de delivery vem líquido da comissão.",
      p: ["D Bancos conta movimento|AC", "D Comissões de plataformas de delivery|DES", "C Contas a receber – aplicativos|AC"] }
  } },

{ id: "recebimento-juros-atraso", c: "receb", t: "Recebimento de cliente com juros e multa por atraso",
  k: "juros multa atraso cliente recebimento encargos mora",
  p: ["D Bancos conta movimento|AC", "C Clientes|AC", "C Receitas financeiras – juros e multas recebidos|RF"],
  x: "Só o principal baixa Clientes. O que veio a mais (juros/multa) é receita financeira.", cpc: ["CPC 48"] },

{ id: "desconto-concedido-recebimento", c: "receb", t: "Desconto concedido para o cliente pagar antes (desconto financeiro)",
  k: "desconto concedido pagamento antecipado cliente condicional abatimento",
  p: ["D Bancos conta movimento|AC", "D Descontos financeiros concedidos|DF", "C Clientes|AC"],
  x: "Desconto CONDICIONAL (depende do pagamento) = despesa financeira. Desconto INCONDICIONAL dado na nota é redução da receita (veja “Desconto incondicional”)." },

{ id: "adiantamento-cliente", c: "receb", t: "Recebimento antecipado de cliente (antes de entregar)",
  k: "adiantamento cliente sinal antecipado entrada pagamento antecipado passivo de contrato",
  e: [
    { n: "Recebimento", p: ["D Bancos conta movimento|AC", "C Adiantamentos de clientes (passivo de contrato)|PC"] },
    { n: "Entrega do bem/serviço", p: ["D Adiantamentos de clientes|PC", "C Receita de vendas/serviços|REC"] }
  ],
  x: "Pelo CPC 47 a receita só nasce quando a obrigação de desempenho é cumprida (entrega). Até lá o dinheiro é um passivo: você deve o produto/serviço.",
  cpc: ["CPC 47"],
  v: {
    loteamento: { x: "Sinal na reserva do lote antes da assinatura do contrato fica como adiantamento até a venda ser formalizada." },
    tecnologia: { x: "Assinatura anual paga à vista: lance tudo como receita diferida e reconheça 1/12 por mês.",
      e: [ { n: "Recebimento anual", p: ["D Bancos conta movimento|AC", "C Receita diferida – assinaturas|PC"] },
           { n: "Todo mês", p: ["D Receita diferida – assinaturas|PC", "C Receita de assinaturas (SaaS)|REC"] } ] }
  } },

{ id: "retencoes-sofridas", c: "receb", t: "Impostos retidos pelo cliente na sua nota (você é o prestador)",
  k: "retencao retido irrf csrf pis cofins csll iss inss nota servico prestador tomador reteve",
  p: ["D Bancos conta movimento (líquido)|AC", "D IRRF retido a compensar|AC", "D PIS/Cofins/CSLL retidos a compensar|AC", "D INSS retido a compensar|AC", "D ISS a recolher (quitado pela retenção)|PC", "C Clientes (valor bruto da nota)|AC"],
  x: "IRRF e CSRF retidos são antecipações: abatem o IRPJ, PIS, Cofins e CSLL que você vai apurar. INSS retido (cessão de mão de obra) compensa na DCTFWeb. ISS retido quita o ISS daquela nota.",
  v: {
    simples: { x: "Empresa do Simples em regra NÃO sofre retenção de IRRF nem de PIS/Cofins/CSLL. Pode sofrer retenção de ISS (abate do DAS a parcela de ISS) e de INSS só no Anexo IV." },
    presumido: { x: "IRRF retido abate o IRPJ trimestral; CSRF abate PIS/Cofins/CSLL do mês/trimestre." }
  } },

{ id: "antecipacao-cartao", c: "receb", t: "Antecipação de recebíveis de cartão",
  k: "antecipacao recebiveis cartao credito antecipar taxa desconto",
  p: ["D Bancos conta movimento|AC", "D Despesas financeiras – deságio de antecipação|DF", "C Cartões a receber|AC"],
  x: "Se a operação transfere os riscos (sem direito de regresso), baixa o recebível. Se a empresa continua responsável (coobrigação), mantenha o recebível e registre um passivo (CPC 48).",
  cpc: ["CPC 48"] },

{ id: "desconto-duplicatas", c: "receb", t: "Desconto de duplicatas no banco",
  k: "desconto duplicata banco antecipacao boleto factoring coobrigacao",
  e: [
    { n: "Desconto", p: ["D Bancos conta movimento|AC", "D Encargos financeiros a apropriar|RPA", "C Duplicatas descontadas (empréstimo)|PC"] },
    { n: "Cliente paga ao banco", p: ["D Duplicatas descontadas|PC", "C Clientes|AC"] },
    { n: "Juros do mês", p: ["D Despesas financeiras – juros|DF", "C Encargos financeiros a apropriar|RPA"] }
  ],
  x: "Com coobrigação o risco continua com a empresa: é um empréstimo (passivo), não baixa de Clientes. Os juros são apropriados pelo prazo (pro rata).",
  cpc: ["CPC 48"] },

{ id: "recuperacao-credito", c: "receb", t: "Recebimento de cliente já baixado como perda",
  k: "recuperacao credito perdido incobravel recebeu perda baixada",
  p: ["D Bancos conta movimento|AC", "C Recuperação de créditos baixados|OR"],
  x: "Se o crédito já saiu do balanço, o recebimento volta como receita (recuperação). Lucro Real: se a perda foi deduzida, a recuperação é tributável." },

/* ============ PAGAMENTOS E DESPESAS ============ */
{ id: "pagamento-fornecedor", c: "pag", t: "Pagamento a fornecedor",
  k: "pagamento pagar paguei fornecedor boleto duplicata baixa contas a pagar",
  p: ["D Fornecedores|PC", "C Bancos conta movimento|AC"],
  x: "A compra já foi lançada quando a nota entrou. O pagamento só baixa a dívida.",
  cpc: ["CPC 48"],
  v: {
    geral: { x: "Com juros/multa por atraso: D Fornecedores + D Juros e multas pagos (despesa financeira) / C Bancos. Com desconto obtido: D Fornecedores / C Bancos + C Descontos obtidos (receita financeira)." }
  } },

{ id: "pagamento-juros-atraso", c: "pag", t: "Pagamento com juros e multa por atraso",
  k: "juros multa atraso pagamento encargos mora boleto vencido",
  p: ["D Fornecedores (valor original)|PC", "D Juros e multas por atraso|DF", "C Bancos conta movimento|AC"],
  x: "Multa de mora contratual é despesa financeira. Multa FISCAL punitiva (infração) é indedutível no Lucro Real." },

{ id: "desconto-obtido", c: "pag", t: "Desconto obtido de fornecedor por pagar antes",
  k: "desconto obtido fornecedor pagamento antecipado",
  p: ["D Fornecedores|PC", "C Bancos conta movimento|AC", "C Descontos financeiros obtidos|RF"],
  x: "Desconto condicional = receita financeira. Desconto incondicional que vem na nota reduz o custo da compra." },

{ id: "adiantamento-fornecedor", c: "pag", t: "Adiantamento a fornecedor (pagou antes de receber)",
  k: "adiantamento fornecedor pagamento antecipado sinal compra",
  e: [
    { n: "Pagamento antecipado", p: ["D Adiantamentos a fornecedores|AC", "C Bancos conta movimento|AC"] },
    { n: "Chegada da mercadoria/nota", p: ["D Estoque (ou despesa/imobilizado)|AC", "C Adiantamentos a fornecedores|AC"] }
  ],
  x: "Enquanto não recebe o bem/serviço, você tem um direito (ativo), não uma despesa." },

{ id: "despesa-vista", c: "pag", t: "Pagamento de despesa (energia, água, internet, telefone, contador…)",
  k: "despesa pagamento conta luz energia agua internet telefone honorarios contabeis material escritorio limpeza",
  e: [
    { n: "Se pagou no mesmo mês", p: ["D Despesa (energia, água, internet…)|DES", "C Bancos conta movimento|AC"] },
    { n: "Se a conta é de um mês e paga no outro (competência)", p: ["D Despesa do mês|DES", "C Contas a pagar|PC"] },
    { n: "Pagamento depois", p: ["D Contas a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Regime de competência: a despesa pertence ao mês em que o serviço foi consumido, não ao mês do pagamento.",
  cpc: ["CPC 00"],
  v: {
    industria: { x: "Energia, água e manutenção da FÁBRICA são custos de produção (CIF), não despesa: D Custos indiretos de fabricação / C Contas a pagar." },
    servicos: { x: "Gastos diretamente ligados ao serviço prestado vão para Custo dos serviços prestados." },
    real: { x: "Energia elétrica consumida no estabelecimento dá crédito de PIS/Cofins não cumulativo: D PIS/Cofins a recuperar pela parcela do crédito." }
  } },

{ id: "despesa-antecipada", c: "pag", t: "Seguro, assinatura ou serviço pago antecipadamente (anual)",
  k: "seguro anual despesa antecipada assinatura software anual pago adiantado apropriacao mensal",
  e: [
    { n: "Pagamento", p: ["D Despesas antecipadas (seguros a apropriar)|AC", "C Bancos conta movimento|AC"] },
    { n: "Todo mês", p: ["D Despesa com seguros|DES", "C Despesas antecipadas|AC"] }
  ],
  x: "O seguro de 12 meses beneficia 12 meses: reconheça 1/12 por mês (competência)." },

{ id: "cartao-corporativo", c: "pag", t: "Despesas no cartão de crédito da empresa",
  k: "cartao credito empresa corporativo fatura compra parcelada",
  e: [
    { n: "Compra no cartão", p: ["D Despesa (ou estoque/imobilizado)|DES", "C Cartão de crédito a pagar|PC"] },
    { n: "Pagamento da fatura", p: ["D Cartão de crédito a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Lance cada compra pela data e natureza, não a fatura inteira como “despesa com cartão”. Juros e IOF da fatura = despesa financeira. Gastos pessoais do sócio NÃO são despesa da empresa." },

{ id: "reembolso-despesa", c: "pag", t: "Reembolso de despesa paga pelo sócio ou funcionário",
  k: "reembolso despesa paga pelo socio funcionario dinheiro proprio",
  e: [
    { n: "Comprovante aprovado", p: ["D Despesa correspondente|DES", "C Reembolsos a pagar|PC"] },
    { n: "Reembolso", p: ["D Reembolsos a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Exija documento em nome da empresa (CNPJ) sempre que possível." },

{ id: "servico-tomado-retencoes", c: "pag", t: "Serviço contratado com retenção de impostos (você é o tomador)",
  k: "retencao tomador servico contratado irrf csrf pis cofins csll iss inss reter nota fornecedor pj",
  e: [
    { n: "Entrada da nota", p: ["D Despesa com serviços de terceiros (valor bruto)|DES", "C Fornecedores (líquido)|PC", "C IRRF a recolher|PC", "C PIS/Cofins/CSLL retidos a recolher|PC", "C ISS retido a recolher|PC", "C INSS retido a recolher|PC"] },
    { n: "Pagamento das guias", p: ["D Tributos retidos a recolher|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Referências usuais: IRRF 1,5% (serviços profissionais) ou 1% (limpeza, conservação, segurança); CSRF 4,65% (PIS 0,65% + Cofins 3% + CSLL 1%); INSS 11% em cessão de mão de obra/empreitada; ISS conforme a lei do município. Confira a lista de serviços sujeitos e os limites de dispensa.",
  v: {
    simples: { x: "Se VOCÊ é do Simples e contrata, em regra não é obrigado a reter IRRF/CSRF (essas retenções são para tomadores PJ em geral — confira). Se o PRESTADOR é do Simples, não retenha IRRF/CSRF; INSS só se ele for do Anexo IV." }
  } },

{ id: "autonomo-rpa", c: "pag", t: "Pagamento a autônomo (RPA – pessoa física)",
  k: "rpa autonomo pessoa fisica recibo pagamento autonomo inss 20 iss irrf freelancer",
  e: [
    { n: "Registro do RPA", p: ["D Serviços prestados por pessoa física|DES", "C Autônomos a pagar (líquido)|PC", "C INSS retido do autônomo (11%)|PC", "C IRRF a recolher (tabela progressiva)|PC", "C ISS retido a recolher (se o município exigir)|PC"] },
    { n: "INSS da empresa (20%)", p: ["D INSS sobre serviços de autônomos|DES", "C INSS a recolher|PC"] }
  ],
  x: "Retenção de 11% do autônomo limitada ao teto do INSS; a empresa paga mais 20% patronal (exceto Simples nos Anexos I, II, III e V). Informe no eSocial (S-1200) e recolha na DCTFWeb.",
  v: { simples: { x: "Anexos I, II, III e V: não lance os 20% patronais (a CPP está no DAS). Retenção de 11% do autônomo continua." } } },

{ id: "multas-indedutiveis", c: "pag", t: "Multa de trânsito ou multa fiscal punitiva",
  k: "multa transito infracao punitiva indedutivel auto de infracao",
  p: ["D Multas indedutíveis|OD", "C Bancos conta movimento|AC"],
  x: "Contabilmente é despesa; no Lucro Real deve ser ADICIONADA no LALUR (não reduz IRPJ/CSLL). Multa de mora por atraso é dedutível." },

{ id: "brindes-doacoes", c: "pag", t: "Brindes e doações feitas pela empresa",
  k: "brinde doacao presente cliente doar patrocinio",
  p: ["D Despesas com brindes / doações|DES", "C Bancos (ou Estoque)|AC"],
  x: "Brindes são indedutíveis no Lucro Real. Doações só são dedutíveis dentro dos limites e entidades previstas em lei (ex.: OSCIP, entidades civis — até 2% do lucro operacional)." },

{ id: "pagamento-duplicidade", c: "pag", t: "Boleto pago em duplicidade ou pagamento indevido",
  k: "duplicidade pago duas vezes pagamento indevido devolucao estorno banco",
  p: ["D Valores a recuperar|AC", "C Bancos conta movimento|AC"],
  x: "Não é despesa: é um direito de receber de volta. Quando devolverem: D Bancos / C Valores a recuperar." },

{ id: "estorno-lancamento", c: "pag", t: "Estorno de lançamento errado",
  k: "estorno estornar lancamento errado corrigir erro inverter",
  p: ["D Conta que foi creditada no lançamento errado|-", "C Conta que foi debitada no lançamento errado|-"],
  x: "Estorno = mesmo lançamento com débito e crédito invertidos, mesmo valor, com histórico citando o original. Depois faça o lançamento correto. Se o erro é de exercício já encerrado, veja “Retificação de erro de anos anteriores” (CPC 23).",
  cpc: ["CPC 23"] },

/* ============ VENDAS E RECEITAS ============ */
{ id: "venda-mercadoria", c: "vendas", t: "Venda de mercadoria (à vista ou a prazo)",
  k: "venda vender vendi mercadoria nota fiscal faturamento nfe receita cmv custo prazo vista",
  e: [
    { n: "1. Receita", p: ["D Clientes (a prazo) ou Bancos/Caixa (à vista)|AC", "C Receita bruta de vendas de mercadorias|REC"] },
    { n: "2. Tributos sobre a venda", p: ["D ICMS sobre vendas|DED", "D PIS sobre vendas|DED", "D Cofins sobre vendas|DED", "C ICMS a recolher|PC", "C PIS a recolher|PC", "C Cofins a recolher|PC"] },
    { n: "3. Baixa do estoque", p: ["D CMV – Custo das mercadorias vendidas|CUS", "C Estoque de mercadorias|AC"] }
  ],
  x: "Três lançamentos: a receita (quando o controle passa ao cliente – CPC 47), os tributos sobre o faturamento (deduções) e o custo do que saiu do estoque (CPC 16).",
  cpc: ["CPC 47", "CPC 16"],
  ex: "Venda de R$ 1.000 a prazo, custo R$ 600, ICMS 18%: D Clientes 1.000 / C Receita 1.000; D ICMS s/ vendas 180 / C ICMS a recolher 180; D CMV 600 / C Estoque 600.",
  v: {
    simples: { x: "No Simples não se destaca PIS/Cofins/ICMS separadamente: provisione o DAS sobre o faturamento.",
      e: [ { n: "Tributos", p: ["D Simples Nacional sobre vendas|DED", "C Simples Nacional a recolher|PC"] } ] },
    presumido: { x: "PIS 0,65% e Cofins 3% cumulativos sobre a receita, sem créditos nas compras. ICMS normal (débito x crédito)." },
    real: { x: "PIS 1,65% e Cofins 7,6% não cumulativos: o débito da venda é abatido pelos créditos das compras e insumos." },
    industria: { x: "Venda de produto fabricado: custo = CPV (estoque de produtos acabados). O IPI é “por fora”: não é receita da empresa.",
      e: [ { n: "Receita com IPI", p: ["D Clientes (total da nota)|AC", "C Receita bruta de vendas de produtos|REC", "C IPI a recolher|PC"] },
           { n: "Custo", p: ["D CPV – Custo dos produtos vendidos|CUS", "C Estoque de produtos acabados|AC"] } ] },
    comercio: { x: "Mercadoria com ICMS-ST já recolhido pelo fornecedor (substituído): não há débito de ICMS na saída." },
    alimentacao: { x: "Taxa de serviço (gorjeta) cobrada na conta NÃO é receita: é do empregado. Veja “Gorjeta / taxa de serviço”." }
  } },

{ id: "venda-cartao", c: "vendas", t: "Venda no cartão de crédito ou débito",
  k: "venda cartao credito debito maquininha administradora taxa mdr",
  e: [
    { n: "Venda", p: ["D Cartões a receber (administradoras)|AC", "C Receita bruta de vendas|REC"] },
    { n: "Crédito da administradora", p: ["D Bancos conta movimento|AC", "D Despesas com taxas de cartão|DES", "C Cartões a receber (administradoras)|AC"] }
  ],
  x: "A receita é o valor cheio da venda. A taxa da maquininha é despesa comercial (não reduz a receita). Concilie Cartões a receber pela agenda da adquirente.",
  cpc: ["CPC 47"] },

{ id: "prestacao-servico", c: "vendas", t: "Prestação de serviço (emissão de NFS-e)",
  k: "servico prestado nota servico nfse faturamento receita servicos iss emitir nota",
  e: [
    { n: "1. Receita", p: ["D Clientes|AC", "C Receita bruta de serviços|REC"] },
    { n: "2. Tributos", p: ["D ISS sobre serviços|DED", "D PIS sobre serviços|DED", "D Cofins sobre serviços|DED", "C ISS a recolher|PC", "C PIS a recolher|PC", "C Cofins a recolher|PC"] }
  ],
  x: "A receita é reconhecida quando o serviço é prestado (em um momento ou ao longo do tempo – CPC 47). Retenções feitas pelo tomador são tratadas no recebimento.",
  cpc: ["CPC 47"],
  v: {
    simples: { x: "Provisione o DAS em vez de ISS/PIS/Cofins separados.", e: [ { n: "Tributos", p: ["D Simples Nacional sobre serviços|DED", "C Simples Nacional a recolher|PC"] } ] },
    presumido: { x: "PIS 0,65% e Cofins 3%. Base presumida de IRPJ/CSLL em regra 32% para serviços." },
    saude: { x: "Clínicas que atendem requisitos de “serviços hospitalares” (incluindo exigência de sociedade empresária e normas da Anvisa) podem usar presunção de 8% IRPJ / 12% CSLL no Presumido. Faturamento de convênio: D Convênios a receber / C Receita de serviços médicos." },
    tecnologia: { x: "SaaS/licença de uso: receita reconhecida ao longo do período de acesso. Implantação só é obrigação separada se o cliente se beneficia dela sozinha (CPC 47)." },
    construcao: { x: "Obras por empreitada: receita ao longo do tempo pelo progresso (medição ou custo incorrido/custo orçado). Veja “Medição de obra”." },
    transporte: { x: "Frete intermunicipal/interestadual paga ICMS (não ISS). Veja “Prestação de frete (CT-e)”." }
  } },

{ id: "devolucao-venda", c: "vendas", t: "Devolução de venda (cliente devolveu)",
  k: "devolucao venda cliente devolveu retorno mercadoria nota devolucao cancelamento",
  e: [
    { n: "1. Receita", p: ["D Devoluções de vendas|DED", "C Clientes (ou Bancos, se devolveu o dinheiro)|AC"] },
    { n: "2. Estorno dos tributos", p: ["D ICMS a recolher (ou ICMS a recuperar)|PC", "D PIS/Cofins a recolher|PC", "C ICMS sobre vendas|DED", "C PIS/Cofins sobre vendas|DED"] },
    { n: "3. Mercadoria volta ao estoque", p: ["D Estoque de mercadorias|AC", "C CMV|CUS"] }
  ],
  x: "Devolução é dedução da receita bruta. Se a mercadoria voltou avariada, avalie o valor realizável (CPC 16).",
  cpc: ["CPC 47", "CPC 16"],
  v: { simples: { x: "No Simples a devolução reduz a receita bruta do mês para cálculo do DAS; não há estorno de ICMS/PIS/Cofins separados." } } },

{ id: "desconto-incondicional", c: "vendas", t: "Desconto incondicional dado na nota fiscal",
  k: "desconto incondicional nota fiscal abatimento comercial venda",
  p: ["D Clientes (valor líquido)|AC", "D Descontos incondicionais concedidos|DED", "C Receita bruta de vendas|REC"],
  x: "Desconto que não depende de evento futuro e consta na nota reduz a receita (e a base de PIS/Cofins). Não confundir com desconto financeiro por pagamento antecipado.",
  cpc: ["CPC 47"] },

{ id: "venda-prazo-avp", c: "vendas", t: "Venda a prazo longo com juros embutidos (ajuste a valor presente)",
  k: "ajuste valor presente avp venda longo prazo juros embutidos parcelado financiamento cliente",
  e: [
    { n: "Venda", p: ["D Clientes (valor total das parcelas)|AC", "C Receita bruta de vendas (valor presente)|REC", "C Juros a apropriar – AVP|RED"] },
    { n: "Todo mês", p: ["D Juros a apropriar – AVP|RED", "C Receitas financeiras – juros|RF"] }
  ],
  x: "Quando o prazo é longo (ou relevante) e há componente de financiamento, a receita é o valor à vista; a diferença é receita financeira ao longo do prazo (CPC 12 e CPC 47 – componente de financiamento significativo). Expediente prático: até 1 ano pode não ajustar.",
  cpc: ["CPC 12", "CPC 47"],
  v: { loteamento: { x: "Vendas de lotes em 100+ meses sem juros explícitos ou com juros abaixo do mercado normalmente exigem AVP." } } },

{ id: "perda-credito", c: "prov", t: "Perda estimada com clientes (PECLD / perdas esperadas)",
  k: "pecld pdd provisao devedores duvidosos perda cliente inadimplencia calote perda esperada credito",
  e: [
    { n: "Constituição/ajuste", p: ["D Despesa com perdas estimadas em créditos|DES", "C Perdas estimadas em créditos de liquidação duvidosa|RED"] },
    { n: "Baixa definitiva (incobrável)", p: ["D Perdas estimadas em créditos de liquidação duvidosa|RED", "C Clientes|AC"] }
  ],
  x: "CPC 48 usa o modelo de PERDA ESPERADA: estime a perda com base em histórico, idade dos títulos e expectativa futura (matriz de provisão). A PECLD contábil é indedutível; a dedução fiscal segue a Lei 9.430/96 (arts. 9º a 12) → controle no LALUR e IR/CS diferidos.",
  cpc: ["CPC 48", "CPC 32"],
  v: { simples: { x: "Sem efeito fiscal, mas a perda deve ser reconhecida para o balanço refletir a realidade (CPC PME seção 11)." } } },

{ id: "subvencao-governamental", c: "vendas", t: "Subvenção / incentivo governamental recebido",
  k: "subvencao governamental incentivo fiscal doacao governo beneficio icms subvencao investimento",
  e: [
    { n: "Recebimento (condições ainda não cumpridas)", p: ["D Bancos conta movimento|AC", "C Subvenções a apropriar|PC"] },
    { n: "Conforme cumpre as condições", p: ["D Subvenções a apropriar|PC", "C Receita de subvenções governamentais|OR"] }
  ],
  x: "CPC 07: a subvenção é receita na medida em que os custos que ela compensa são reconhecidos. Incentivos de ICMS: a Lei 14.789/2023 mudou o tratamento fiscal (crédito fiscal de subvenção para investimento) — avalie com o tributário.",
  cpc: ["CPC 07"] },

/* ============ COMPRAS E ESTOQUES ============ */
{ id: "compra-mercadoria", c: "compras", t: "Compra de mercadoria para revenda",
  k: "compra comprei mercadoria revenda estoque nota entrada fornecedor credito icms pis cofins",
  p: ["D Estoque de mercadorias (custo sem os tributos recuperáveis)|AC", "D ICMS a recuperar|AC", "D PIS a recuperar|AC", "D Cofins a recuperar|AC", "C Fornecedores (total da nota)|PC"],
  x: "Custo do estoque = preço + frete + seguro + tributos NÃO recuperáveis − descontos incondicionais (CPC 16). Tributo que você vai compensar não entra no custo.",
  cpc: ["CPC 16"],
  ex: "Nota de R$ 1.000 com ICMS 18% (Lucro Real): D ICMS a recuperar 180; D PIS 16,50; D Cofins 76,00; D Estoque 727,50 / C Fornecedores 1.000. (PIS/Cofins calculados sobre a base sem ICMS, conforme regra vigente.)",
  v: {
    simples: { x: "Sem créditos: tudo vai para o estoque.", p: ["D Estoque de mercadorias (total da nota)|AC", "C Fornecedores|PC"] },
    presumido: { x: "Credita só o ICMS. PIS/Cofins cumulativos não geram crédito.", p: ["D Estoque de mercadorias|AC", "D ICMS a recuperar|AC", "C Fornecedores|PC"] },
    comercio: { x: "Mercadoria com ICMS-ST: o ICMS-ST pago integra o custo (não é recuperável para o substituído)." }
  } },

{ id: "compra-materia-prima", c: "compras", t: "Compra de matéria-prima (indústria)",
  k: "compra materia prima insumo industria ipi credito",
  p: ["D Estoque de matérias-primas|AC", "D ICMS a recuperar|AC", "D IPI a recuperar|AC", "D PIS/Cofins a recuperar|AC", "C Fornecedores|PC"],
  x: "Insumos dão crédito de IPI e ICMS; no Lucro Real também de PIS/Cofins não cumulativos.",
  cpc: ["CPC 16"], so: ["industria"] },

{ id: "frete-compra", c: "compras", t: "Frete pago na compra de mercadoria",
  k: "frete compra transporte cte transportadora custo aquisicao",
  p: ["D Estoque de mercadorias|AC", "D ICMS a recuperar (se o CT-e der crédito)|AC", "C Fornecedores – transportadora|PC"],
  x: "Frete para trazer a mercadoria até a empresa é CUSTO do estoque (CPC 16), não despesa. Frete na venda é despesa comercial.",
  cpc: ["CPC 16"] },

{ id: "devolucao-compra", c: "compras", t: "Devolução de compra ao fornecedor",
  k: "devolucao compra fornecedor devolver mercadoria nota devolucao",
  p: ["D Fornecedores|PC", "C Estoque de mercadorias|AC", "C ICMS a recuperar (estorno do crédito)|AC", "C PIS/Cofins a recuperar|AC"],
  x: "Desfaz a compra pelo mesmo valor e estorna os créditos tomados." },

{ id: "cmv-periodico", c: "compras", t: "Apuração do CMV pelo inventário (estoque periódico)",
  k: "cmv inventario estoque periodico apuracao custo mercadoria vendida contagem",
  p: ["D CMV – Custo das mercadorias vendidas|CUS", "C Estoque de mercadorias|AC"],
  x: "CMV = Estoque inicial + Compras líquidas − Estoque final (contado). Quem tem controle permanente baixa o custo a cada venda.",
  cpc: ["CPC 16"] },

{ id: "perda-estoque", c: "compras", t: "Perda de estoque (avaria, vencimento, furto)",
  k: "perda estoque avaria vencido furto roubo quebra validade descarte",
  e: [
    { n: "Baixa", p: ["D Perdas com estoques|OD", "C Estoque de mercadorias|AC"] },
    { n: "Estorno do crédito de ICMS (quando exigido)", p: ["D Perdas com estoques|OD", "C ICMS a recuperar|AC"] }
  ],
  x: "Perdas anormais vão para o resultado no período. Guarde laudo/boletim de ocorrência para a dedutibilidade.",
  cpc: ["CPC 16"] },

{ id: "ajuste-vrl", c: "compras", t: "Ajuste do estoque ao valor realizável líquido",
  k: "valor realizavel liquido vrl estoque obsoleto desvalorizacao provisao estoque",
  p: ["D Perdas estimadas em estoques|CUS", "C Provisão para ajuste ao valor realizável|RED"],
  x: "Estoque é medido pelo MENOR entre custo e valor realizável líquido (preço de venda − custos para vender/terminar). Provisão indedutível no Lucro Real até a perda se realizar.",
  cpc: ["CPC 16"] },

{ id: "producao-industria", c: "compras", t: "Produção: matéria-prima, mão de obra e produto acabado",
  k: "producao fabrica custo requisicao materia prima mod cif produto acabado elaboracao",
  e: [
    { n: "Requisição de matéria-prima", p: ["D Produtos em elaboração|AC", "C Estoque de matérias-primas|AC"] },
    { n: "Mão de obra direta e custos indiretos", p: ["D Produtos em elaboração|AC", "C Salários e encargos da produção / CIF|CUS"] },
    { n: "Produto pronto", p: ["D Estoque de produtos acabados|AC", "C Produtos em elaboração|AC"] },
    { n: "Venda", p: ["D CPV – Custo dos produtos vendidos|CUS", "C Estoque de produtos acabados|AC"] }
  ],
  x: "Custeio por absorção: MP + MOD + CIF (inclusive depreciação da fábrica) formam o custo do produto. Custos fixos alocados pela capacidade normal; ociosidade anormal vai direto ao resultado.",
  cpc: ["CPC 16"], so: ["industria"] },

{ id: "importacao", c: "compras", t: "Importação de mercadoria",
  k: "importacao importar fornecedor exterior di duimp aduaneiro ii cambio",
  e: [
    { n: "Registro", p: ["D Estoque (FOB + frete + seguro + II + tributos não recuperáveis + despesas aduaneiras)|AC", "D ICMS/IPI/PIS/Cofins-importação a recuperar|AC", "C Fornecedores estrangeiros|PC", "C Bancos (tributos e despesas pagos)|AC"] }
  ],
  x: "O fornecedor estrangeiro é convertido pela taxa da data da transação; até o pagamento gera variação cambial (CPC 02).",
  cpc: ["CPC 16", "CPC 02"] },

/* ============ TRIBUTOS ============ */
{ id: "apuracao-icms", c: "trib", t: "Apuração mensal do ICMS (débitos x créditos)",
  k: "apuracao icms debito credito compensacao saldo credor devedor sped",
  e: [
    { n: "Compensação", p: ["D ICMS a recolher|PC", "C ICMS a recuperar|AC"] },
    { n: "Pagamento do saldo devedor", p: ["D ICMS a recolher|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Compense pelo MENOR valor entre débitos e créditos. Se sobra crédito, ele fica no ativo para o mês seguinte. Bata com o livro de apuração/SPED Fiscal." },

{ id: "apuracao-pis-cofins", c: "trib", t: "Apuração de PIS e Cofins não cumulativos",
  k: "pis cofins apuracao nao cumulativo credito debito efd contribuicoes",
  e: [
    { n: "Compensação", p: ["D PIS a recolher|PC", "D Cofins a recolher|PC", "C PIS a recuperar|AC", "C Cofins a recuperar|AC"] },
    { n: "Pagamento", p: ["D PIS/Cofins a recolher|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Só no Lucro Real (não cumulativo). Retenções sofridas (CSRF) também abatem o saldo a pagar.",
  so: [], v: { presumido: { x: "No Presumido não há créditos: só pague o PIS/Cofins provisionado sobre a receita." } } },

{ id: "das-simples", c: "trib", t: "Simples Nacional (DAS) – provisão e pagamento",
  k: "das simples nacional provisao guia pagamento pgdas",
  e: [
    { n: "Provisão do mês", p: ["D Simples Nacional sobre a receita|DED", "C Simples Nacional a recolher|PC"] },
    { n: "Pagamento", p: ["D Simples Nacional a recolher|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Provisione no mês do faturamento (competência), mesmo que o DAS vença no mês seguinte.",
  so: [], v: {} },

{ id: "pagamento-tributo", c: "trib", t: "Pagamento de guia de tributo (DARF, GPS, DAE, ISS) com ou sem multa",
  k: "pagamento imposto guia darf gps dae das iss tributo multa juros atraso dctfweb",
  p: ["D Tributo a recolher (valor principal)|PC", "D Multas fiscais de mora|DF", "D Juros sobre tributos (Selic)|DF", "C Bancos conta movimento|AC"],
  x: "O tributo foi provisionado na competência; o pagamento só baixa o passivo. Multa de mora e juros são despesas financeiras dedutíveis." },

{ id: "compensacao-irrf", c: "trib", t: "Compensar IRRF/CSRF retidos com o imposto devido",
  k: "compensar irrf retido csrf antecipacao abater imposto devido",
  p: ["D IRPJ a recolher / CSLL a recolher / PIS e Cofins a recolher|PC", "C IRRF / CSRF retidos a compensar|AC"],
  x: "As retenções sofridas no período abatem o tributo apurado. Saldo que sobrar pode ser restituído ou compensado via PER/DCOMP." },

{ id: "parcelamento-tributos", c: "trib", t: "Parcelamento de tributos",
  k: "parcelamento tributario refis divida ativa parcelar imposto atrasado",
  e: [
    { n: "Adesão", p: ["D Tributos a recolher (originais)|PC", "D Multas e juros incluídos no parcelamento|DF", "C Parcelamento de tributos – CP|PC", "C Parcelamento de tributos – LP|PNC"] },
    { n: "Pagamento da parcela", p: ["D Parcelamento de tributos – CP|PC", "D Juros Selic da parcela|DF", "C Bancos conta movimento|AC"] }
  ],
  x: "Separe curto e longo prazo e transfira mensalmente as parcelas que passam a vencer em até 12 meses." },

{ id: "cbs-ibs-2026", c: "trib", t: "CBS e IBS (Reforma Tributária) — 2026 ano-teste",
  k: "cbs ibs reforma tributaria lc 214 iva dual split payment 2026 2027",
  p: ["D (sem lançamento de despesa em 2026, em regra)|-", "C Apenas controle extracontábil dos valores destacados|-"],
  x: "Em 2026 a nota destaca CBS (0,9%) e IBS (0,1%) para teste; cumprindo as obrigações acessórias, não há recolhimento efetivo (o valor é compensável com PIS/Cofins). A partir de 2027 a CBS substitui PIS/Cofins: tributo “por fora” e não cumulativo → D Clientes / C Receita / C CBS a recolher; nas compras D CBS a recuperar. Orientação em evolução: confira a regulamentação vigente.",
  cpc: ["CPC 47"] },

{ id: "ret-incorporacao", c: "trib", t: "RET – Regime Especial de Tributação (patrimônio de afetação)",
  k: "ret regime especial tributacao patrimonio afetacao incorporacao 4",
  e: [
    { n: "Provisão sobre a receita recebida", p: ["D RET sobre receitas|DED", "C RET a recolher|PC"] }
  ],
  x: "Incorporação com patrimônio de afetação pode optar pelo RET: pagamento unificado (IRPJ, CSLL, PIS e Cofins) de 4% sobre as receitas recebidas do empreendimento (1% em habitação social, conforme lei). Controle cada empreendimento separadamente.",
  so: ["incorporacao"] },

{ id: "tributos-diferidos-imobiliario", c: "trib", t: "Tributos diferidos de venda imobiliária a prazo (regime de caixa fiscal)",
  k: "tributos diferidos pis cofins irpj csll diferido venda imovel lote prazo regime caixa",
  e: [
    { n: "Receita contábil reconhecida", p: ["D PIS/Cofins sobre vendas (diferidos)|DED", "D IRPJ/CSLL diferidos|IR", "C Tributos diferidos – CP/LP|PC"] },
    { n: "Conforme recebe as parcelas", p: ["D Tributos diferidos|PC", "C PIS/Cofins/IRPJ/CSLL a recolher|PC"] }
  ],
  x: "Na venda imobiliária a prazo a legislação permite tributar conforme o recebimento, enquanto a contabilidade reconhece a receita antes (CPC 47). A diferença temporária gera tributos diferidos (CPC 32).",
  cpc: ["CPC 32", "CPC 47"], so: ["loteamento", "incorporacao"] },

/* ============ FOLHA E PESSOAL ============ */
{ id: "folha-pagamento", c: "folha", t: "Folha de pagamento mensal (salários e encargos)",
  k: "folha pagamento salario salarios funcionario empregado inss fgts irrf encargos provisao mensal",
  e: [
    { n: "1. Salários e descontos", p: ["D Salários (despesa ou custo)|DES", "C Salários a pagar (líquido)|PC", "C INSS retido dos empregados|PC", "C IRRF sobre salários|PC", "C Adiantamento de salários (vale já pago)|AC"] },
    { n: "2. INSS patronal (20% + RAT + terceiros)", p: ["D INSS patronal (despesa)|DES", "C INSS a recolher|PC"] },
    { n: "3. FGTS 8%", p: ["D FGTS (despesa)|DES", "C FGTS a recolher|PC"] },
    { n: "4. Pagamento", p: ["D Salários a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Lance pela competência do mês trabalhado (o pagamento até o 5º dia útil do mês seguinte só baixa o passivo). INSS e IRRF descontados do empregado são passivos — a empresa só repassa.",
  cpc: ["CPC 33"],
  v: {
    simples: { x: "Anexos I, II, III e V: a CPP (INSS patronal) está dentro do DAS — NÃO lance o passo 2. Anexo IV paga a CPP à parte. FGTS 8% é sempre devido." },
    industria: { x: "Salários e encargos do pessoal da fábrica são CUSTO de produção (vão para Produtos em elaboração), não despesa." },
    servicos: { x: "Pessoal que executa o serviço → Custo dos serviços prestados. Administrativo → despesa." },
    construcao: { x: "Mão de obra da obra é custo do contrato. Verifique se a empresa está na desoneração (CPRB) durante a transição de reoneração gradual." },
    alimentacao: { x: "Gorjetas repassadas integram a remuneração (incidem INSS/FGTS)." }
  } },

{ id: "adiantamento-salarial", c: "folha", t: "Adiantamento salarial (vale do dia 20)",
  k: "adiantamento salarial vale quinzena dia 20 antecipacao salario",
  p: ["D Adiantamento de salários|AC", "C Bancos conta movimento|AC"],
  x: "É um direito até a folha fechar; na folha ele é descontado (crédito em Adiantamento de salários)." },

{ id: "provisao-ferias", c: "folha", t: "Provisão de férias (+1/3 + encargos)",
  k: "provisao ferias terco constitucional encargos mensal gozo ferias",
  e: [
    { n: "Todo mês (1/12)", p: ["D Despesa com férias|DES", "C Provisão de férias|PC"] },
    { n: "Encargos sobre a provisão", p: ["D INSS/FGTS sobre férias|DES", "C Provisão de encargos sobre férias|PC"] },
    { n: "Quando o empregado sai de férias", p: ["D Provisão de férias|PC", "C Férias a pagar (líquido)|PC", "C INSS/IRRF retidos|PC"] }
  ],
  x: "Mensalmente: (salário + 1/3) ÷ 12 por empregado. Ajuste a provisão a cada reajuste salarial.",
  cpc: ["CPC 33", "CPC 25"],
  v: { simples: { x: "Na provisão de encargos, inclua só FGTS (e INSS patronal apenas se Anexo IV)." } } },

{ id: "provisao-13", c: "folha", t: "Provisão e pagamento do 13º salário",
  k: "13 decimo terceiro gratificacao natalina provisao primeira segunda parcela",
  e: [
    { n: "Todo mês (1/12)", p: ["D Despesa com 13º salário|DES", "C Provisão de 13º salário|PC"] },
    { n: "Encargos", p: ["D INSS/FGTS sobre 13º|DES", "C Provisão de encargos sobre 13º|PC"] },
    { n: "1ª parcela (até 30/11)", p: ["D Provisão de 13º salário|PC", "C Bancos conta movimento|AC"] },
    { n: "2ª parcela (até 20/12)", p: ["D Provisão de 13º salário|PC", "C Bancos conta movimento|AC", "C INSS e IRRF sobre 13º|PC"] }
  ],
  x: "Na 1ª parcela não há desconto de INSS/IRRF; eles incidem na 2ª, sobre o valor total.",
  cpc: ["CPC 33"] },

{ id: "rescisao", c: "folha", t: "Rescisão de contrato de trabalho",
  k: "rescisao demissao desligamento aviso previo multa fgts 40 verbas rescisorias",
  e: [
    { n: "Verbas", p: ["D Provisão de férias e de 13º (baixa do saldo)|PC", "D Despesa com indenizações (aviso prévio indenizado, multa 40% FGTS)|DES", "C Rescisões a pagar (líquido)|PC", "C INSS/IRRF retidos|PC", "C FGTS a recolher (mês + multa)|PC"] },
    { n: "Pagamento", p: ["D Rescisões a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Use primeiro o saldo das provisões; o que exceder vai para despesa. Pagamento em até 10 dias do término.",
  cpc: ["CPC 33"] },

{ id: "pro-labore", c: "folha", t: "Pró-labore dos sócios",
  k: "pro labore prolabore socio remuneracao socio administrador inss 11 20",
  e: [
    { n: "Pró-labore", p: ["D Pró-labore (despesa)|DES", "C Pró-labore a pagar (líquido)|PC", "C INSS retido do sócio (11%)|PC", "C IRRF sobre pró-labore|PC"] },
    { n: "INSS da empresa (20%)", p: ["D INSS sobre pró-labore|DES", "C INSS a recolher|PC"] }
  ],
  x: "Pró-labore é remuneração pelo trabalho (tem INSS e IRRF). Distribuição de lucros é outra coisa (veja “Distribuição de lucros”). Sócio que trabalha na empresa deve ter pró-labore.",
  v: { simples: { x: "Anexos I, II, III e V: não lance os 20% patronais (está no DAS). Os 11% do sócio continuam." } } },

{ id: "vale-transporte", c: "folha", t: "Vale-transporte e benefícios (VR/VA)",
  k: "vale transporte vt vale refeicao alimentacao beneficio desconto 6",
  e: [
    { n: "Compra/recarga", p: ["D Despesa com vale-transporte / alimentação|DES", "C Bancos conta movimento|AC"] },
    { n: "Desconto do empregado na folha (até 6% do salário para VT)", p: ["D Salários a pagar|PC", "C Despesa com vale-transporte (recuperação)|DES"] }
  ],
  x: "Só a parte suportada pela empresa fica como despesa. Benefícios pagos de forma correta não integram salário para encargos." },

{ id: "plr", c: "folha", t: "Participação nos lucros e resultados (PLR)",
  k: "plr participacao lucros resultados bonus empregados",
  p: ["D Despesa com PLR|DES", "C PLR a pagar|PC"],
  x: "Provisione quando houver obrigação (acordo/metas atingidas) e estimativa confiável — CPC 33. PLR conforme Lei 10.101 não tem encargos.",
  cpc: ["CPC 33"] },

{ id: "gorjeta", c: "folha", t: "Gorjeta / taxa de serviço (10%)",
  k: "gorjeta taxa servico 10 garcom restaurante",
  e: [
    { n: "Recebida na conta do cliente", p: ["D Caixa / Cartões a receber|AC", "C Gorjetas a repassar|PC"] },
    { n: "Repasse na folha", p: ["D Gorjetas a repassar|PC", "C Salários a pagar|PC"] }
  ],
  x: "A gorjeta pertence aos empregados (Lei 13.419/2017): não é receita da empresa. Integra a remuneração para encargos.",
  so: ["alimentacao"] },

/* ============ IMOBILIZADO E INTANGÍVEL ============ */
{ id: "compra-imobilizado", c: "imob", t: "Compra de bem do imobilizado (máquina, veículo, computador, móvel)",
  k: "compra imobilizado maquina veiculo carro computador movel equipamento ativo fixo aquisicao bem",
  p: ["D Imobilizado – (Máquinas / Veículos / Computadores / Móveis)|ANC", "C Fornecedores ou Bancos|PC"],
  x: "Custo = preço + frete + instalação + tributos não recuperáveis + gastos para colocar em funcionamento (CPC 27). Itens de pequeno valor ou vida curta (< 1 ano) podem ir direto para despesa conforme política.",
  cpc: ["CPC 27"],
  v: {
    real: { x: "Lucro Real: crédito de ICMS do ativo em 48 meses (CIAP) e PIS/Cofins sobre máquinas usadas na produção/serviço (pela depreciação ou regra específica).",
      p: ["D Imobilizado (custo líquido de créditos)|ANC", "D ICMS a recuperar – CIAP (1/48 por mês)|AC", "C Fornecedores|PC"] },
    loteamento: { x: "Terrenos e lotes destinados à VENDA não são imobilizado: são estoque (Imóveis a comercializar)." }
  } },

{ id: "depreciacao", c: "imob", t: "Depreciação mensal",
  k: "depreciacao depreciar mensal vida util taxa desgaste imobilizado",
  p: ["D Despesa de depreciação (ou Custo, se usado na produção)|DES", "C Depreciação acumulada|RED"],
  x: "Pelo CPC 27 a depreciação segue a VIDA ÚTIL ECONÔMICA estimada e o valor residual, revisados ao menos anualmente. Terrenos não depreciam. Taxas fiscais (ex.: veículos 20%, máquinas 10%, edificações 4% a.a.) são referência tributária; se diferentes da contábil, controle a diferença no LALUR/diferidos.",
  cpc: ["CPC 27", "CPC 32"],
  ex: "Máquina de R$ 120.000, valor residual R$ 0, vida útil 10 anos → 120.000 ÷ 120 meses = R$ 1.000/mês.",
  v: { industria: { x: "Depreciação de máquinas e prédio da fábrica é CIF (custo de produção)." },
       agro: { x: "Plantas portadoras (ex.: café, laranja) são imobilizado e depreciam; o produto colhido segue o CPC 29." } } },

{ id: "venda-imobilizado", c: "imob", t: "Venda ou baixa de imobilizado",
  k: "venda imobilizado baixa ativo alienacao vender carro maquina sucata ganho perda capital",
  e: [
    { n: "1. Venda", p: ["D Bancos / Contas a receber|AC", "C Receita na alienação de imobilizado|OR"] },
    { n: "2. Baixa do bem", p: ["D Custo do imobilizado baixado|OD", "D Depreciação acumulada|RED", "C Imobilizado (custo de aquisição)|ANC"] }
  ],
  x: "O resultado (ganho ou perda) é preço de venda − valor contábil líquido. Venda de imobilizado não compõe receita bruta para PIS/Cofins; no Presumido o ganho de capital é somado integralmente à base do IRPJ/CSLL.",
  cpc: ["CPC 27"] },

{ id: "impairment", c: "imob", t: "Perda por redução ao valor recuperável (impairment)",
  k: "impairment valor recuperavel perda desvalorizacao ativo teste recuperabilidade",
  p: ["D Perda por redução ao valor recuperável|OD", "C Perda acumulada por impairment|RED"],
  x: "Quando há indício de desvalorização, compare o valor contábil com o recuperável (maior entre valor justo − custo de venda e valor em uso). Ágio (goodwill) e intangíveis de vida indefinida: teste anual obrigatório. Perda indedutível até a realização.",
  cpc: ["CPC 01"] },

{ id: "obras-andamento", c: "imob", t: "Construção de imóvel/ativo para uso próprio (obras em andamento)",
  k: "obras andamento construcao propria benfeitoria imobilizado em andamento juros capitalizados",
  e: [
    { n: "Gastos com a obra", p: ["D Imobilizado em andamento|ANC", "C Fornecedores / Bancos|PC"] },
    { n: "Juros de empréstimo específico (CPC 20)", p: ["D Imobilizado em andamento|ANC", "C Juros a pagar / Encargos a apropriar|PC"] },
    { n: "Conclusão", p: ["D Edificações|ANC", "C Imobilizado em andamento|ANC"] }
  ],
  x: "Não deprecia enquanto está em andamento. Juros de empréstimos usados na obra (ativo qualificável) são capitalizados até o ativo ficar pronto.",
  cpc: ["CPC 27", "CPC 20"] },

{ id: "benfeitoria-terceiros", c: "imob", t: "Reforma/benfeitoria em imóvel alugado",
  k: "benfeitoria imovel terceiros alugado reforma melhoria",
  p: ["D Benfeitorias em imóveis de terceiros|ANC", "C Fornecedores / Bancos|PC"],
  x: "Deprecie/amortize pelo MENOR entre o prazo do contrato de aluguel e a vida útil. Manutenção que só conserva é despesa.",
  cpc: ["CPC 27"] },

{ id: "intangivel", c: "imob", t: "Software, marca e intangível (compra e desenvolvimento)",
  k: "intangivel software licenca marca patente desenvolvimento amortizacao sistema",
  e: [
    { n: "Compra de licença / marca", p: ["D Intangível – softwares / marcas|ANC", "C Fornecedores|PC"] },
    { n: "Amortização mensal (vida útil definida)", p: ["D Despesa de amortização|DES", "C Amortização acumulada|RED"] }
  ],
  x: "Gastos de PESQUISA são sempre despesa. Gastos de DESENVOLVIMENTO só viram ativo se atender todos os critérios do CPC 04 (viabilidade técnica, intenção, capacidade de usar/vender, benefício provável, recursos e mensuração confiável). Intangível de vida indefinida não amortiza (teste anual de impairment).",
  cpc: ["CPC 04", "CPC 01"],
  v: { tecnologia: { x: "Desenvolvimento interno de software: D Intangível em desenvolvimento / C Salários e serviços (só na fase de desenvolvimento). Manutenção e correções = despesa." } } },

{ id: "propriedade-investimento", c: "imob", t: "Imóvel mantido para renda (propriedade para investimento)",
  k: "propriedade para investimento imovel renda aluguel valor justo holding",
  e: [
    { n: "Aquisição", p: ["D Propriedades para investimento|ANC", "C Bancos / Contas a pagar|AC"] },
    { n: "Ajuste a valor justo (se adotar o método do valor justo)", p: ["D Propriedades para investimento|ANC", "C Ganho com valor justo de propriedades para investimento|OR"] }
  ],
  x: "Imóvel para aluguel ou valorização (não para uso próprio nem para venda no curso normal) segue o CPC 28: custo (com depreciação) ou valor justo. Fiscalmente, ganhos de valor justo são controlados em subconta e não tributados até a realização (Lei 12.973/2014).",
  cpc: ["CPC 28", "CPC 46"], so: ["imobiliaria", "loteamento", "incorporacao"] },

{ id: "mantido-venda", c: "imob", t: "Ativo não circulante mantido para venda",
  k: "mantido para venda descontinuada reclassificacao ativo venda",
  p: ["D Ativos não circulantes mantidos para venda|AC", "C Imobilizado (valor contábil líquido)|ANC"],
  x: "Quando a venda é altamente provável em 12 meses: reclassifique, pare de depreciar e meça pelo menor entre valor contábil e valor justo − despesas de venda.",
  cpc: ["CPC 31"] },

/* ============ EMPRÉSTIMOS ============ */
{ id: "captacao-emprestimo", c: "emp", t: "Empréstimo bancário recebido",
  k: "emprestimo bancario capital de giro financiamento banco captacao credito iof tarifa",
  p: ["D Bancos conta movimento (valor líquido creditado)|AC", "D Custos de transação a apropriar (IOF, tarifas)|RPA", "C Empréstimos e financiamentos – CP / LP|PC"],
  x: "O passivo é medido ao custo amortizado (CPC 48). IOF e tarifas de contratação são custos de transação apropriados pela taxa efetiva ao longo do contrato (CPC 08). Separe parcelas de curto (até 12 meses) e longo prazo.",
  cpc: ["CPC 48", "CPC 08"] },

{ id: "pagamento-parcela-emprestimo", c: "emp", t: "Pagamento de parcela de empréstimo/financiamento",
  k: "parcela emprestimo pagamento financiamento juros amortizacao principal prestacao",
  e: [
    { n: "Juros do mês (competência)", p: ["D Despesas financeiras – juros|DF", "C Juros a pagar (ou Encargos a apropriar)|PC"] },
    { n: "Pagamento", p: ["D Empréstimos e financiamentos (principal)|PC", "D Juros a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Use o extrato/planilha do banco para separar principal e juros. Só os juros são despesa; o principal baixa a dívida." },

{ id: "transferencia-lp-cp", c: "emp", t: "Transferência do longo para o curto prazo",
  k: "transferencia longo prazo curto prazo reclassificacao lp cp parcelas 12 meses",
  p: ["D Empréstimos e financiamentos – LP|PNC", "C Empréstimos e financiamentos – CP|PC"],
  x: "Todo mês (ou no balanço), mova para o circulante o que vence nos próximos 12 meses. Vale também para clientes e parcelamentos.",
  cpc: ["CPC 26"],
  v: { loteamento: { x: "Faça o mesmo com a carteira de clientes: D Clientes por venda de lotes – CP / C Clientes por venda de lotes – LP." } } },

{ id: "financiamento-veiculo", c: "emp", t: "Compra de veículo/máquina financiada (CDC/Finame)",
  k: "financiamento veiculo carro cdc finame leasing financiado juros",
  p: ["D Veículos / Máquinas|ANC", "D Encargos financeiros a apropriar|RPA", "C Financiamentos (valor total das parcelas) – CP/LP|PC"],
  x: "O bem entra pelo preço à vista; os juros embutidos são apropriados mês a mês como despesa financeira.",
  cpc: ["CPC 27", "CPC 48"] },

{ id: "emprestimo-socio", c: "emp", t: "Empréstimo entre empresa e sócio (mútuo)",
  k: "mutuo emprestimo socio empresa emprestou dinheiro conta corrente socio",
  e: [
    { n: "Sócio empresta para a empresa", p: ["D Bancos conta movimento|AC", "C Empréstimos de sócios (mútuo)|PNC"] },
    { n: "Empresa empresta para o sócio", p: ["D Créditos com sócios (mútuo)|ANC", "C Bancos conta movimento|AC"] }
  ],
  x: "Formalize por contrato. Mútuo tem IOF; empréstimo da empresa ao sócio pode ter consequências fiscais (Lucro Real) e não pode virar distribuição disfarçada. Partes relacionadas devem ser divulgadas (CPC 05).",
  cpc: ["CPC 05"] },

/* ============ ALUGUEL / ARRENDAMENTO ============ */
{ id: "aluguel-despesa", c: "arr", t: "Pagamento de aluguel (como despesa)",
  k: "aluguel pagar pagamento locacao sala imovel despesa aluguel irrf pessoa fisica",
  p: ["D Despesa com aluguel|DES", "C Bancos conta movimento (ou Aluguéis a pagar)|AC"],
  x: "Aluguel vai direto para despesa quando: a empresa usa CPC PME (seção 20), ou o contrato é de curto prazo (≤ 12 meses) ou de baixo valor (isenções do CPC 06). Nos demais casos, veja “Contrato de aluguel – CPC 06”. Se o locador é PESSOA FÍSICA, a empresa retém IRRF pela tabela progressiva: C IRRF a recolher.",
  cpc: ["CPC 06"] },

{ id: "arrendamento-cpc06", c: "arr", t: "Contrato de aluguel/arrendamento pelo CPC 06 (arrendatário)",
  k: "cpc 06 arrendamento direito de uso passivo de arrendamento leasing ifrs 16 aluguel contrato longo",
  e: [
    { n: "Início do contrato", p: ["D Ativo de direito de uso|ANC", "D Juros a apropriar sobre arrendamento|RPA", "C Passivo de arrendamento (soma das parcelas)|PC"] },
    { n: "Todo mês – depreciação", p: ["D Despesa de depreciação – direito de uso|DES", "C Depreciação acumulada – direito de uso|RED"] },
    { n: "Todo mês – juros", p: ["D Despesas financeiras – juros de arrendamento|DF", "C Juros a apropriar sobre arrendamento|RPA"] },
    { n: "Pagamento da parcela", p: ["D Passivo de arrendamento|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "O ativo e o passivo nascem pelo valor presente das parcelas (taxa incremental de empréstimo). A despesa de aluguel deixa de existir: vira depreciação + juros. Fiscalmente, a dedução continua sendo o aluguel pago (controle no LALUR).",
  cpc: ["CPC 06", "CPC 32"],
  v: { simples: { x: "Pequenas empresas que usam CPC PME tratam aluguel operacional como despesa — use “Pagamento de aluguel”." } } },

{ id: "receita-aluguel", c: "arr", t: "Receita de aluguel (você é o locador)",
  k: "receita aluguel locador alugar imovel inquilino locacao recebida",
  e: [
    { n: "Competência do mês", p: ["D Aluguéis a receber|AC", "C Receita de aluguéis|REC"] },
    { n: "Recebimento", p: ["D Bancos conta movimento|AC", "C Aluguéis a receber|AC"] }
  ],
  x: "Para o locador, arrendamento operacional gera receita linear pelo prazo (CPC 06). Se aluga imóveis como atividade, a receita é operacional (receita bruta). No Presumido, presunção de 32%.",
  cpc: ["CPC 06", "CPC 28"],
  v: { imobiliaria: { x: "Holding patrimonial: o imóvel alugado é propriedade para investimento (CPC 28), não imobilizado." } } },

{ id: "administradora-imoveis", c: "arr", t: "Imobiliária que administra aluguel de terceiros",
  k: "administradora imobiliaria repasse proprietario taxa administracao comissao aluguel terceiros",
  e: [
    { n: "Recebe o aluguel do inquilino", p: ["D Bancos conta movimento|AC", "C Repasses a proprietários|PC", "C Receita de taxa de administração|REC"] },
    { n: "Repasse ao proprietário", p: ["D Repasses a proprietários|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "A imobiliária é AGENTE: sua receita é só a taxa de administração/comissão, não o aluguel inteiro (CPC 47 – principal x agente).",
  cpc: ["CPC 47"], so: ["imobiliaria"] },

/* ============ PROVISÕES ============ */
{ id: "provisao-contingencia", c: "prov", t: "Processo judicial / trabalhista (provisão para contingência)",
  k: "provisao contingencia processo judicial trabalhista acao perda provavel possivel remota deposito judicial",
  e: [
    { n: "Perda PROVÁVEL e estimável", p: ["D Despesa com provisão para contingências|DES", "C Provisão para contingências|PNC"] },
    { n: "Depósito judicial", p: ["D Depósitos judiciais|ANC", "C Bancos conta movimento|AC"] },
    { n: "Reversão (ganhou ou reduziu)", p: ["D Provisão para contingências|PNC", "C Reversão de provisões|OR"] }
  ],
  x: "Provável → provisiona. Possível → só divulga em nota explicativa. Remota → nada. A provisão é indedutível até o pagamento (adição no LALUR).",
  cpc: ["CPC 25"] },

{ id: "provisao-garantia", c: "prov", t: "Provisão para garantia de produtos/obras",
  k: "garantia provisao assistencia tecnica obra defeito",
  p: ["D Despesa com garantias|DES", "C Provisão para garantias|PC"],
  x: "Constitua com base no histórico de gastos com garantia sobre as vendas do período (CPC 25).",
  cpc: ["CPC 25"],
  v: { construcao: { x: "Construtoras/incorporadoras: provisão para garantia de obra (responsabilidade de 5 anos) com base em histórico por m² ou % do custo." },
       incorporacao: { x: "Provisão para garantia pós-entrega das unidades, normalmente % do custo de construção." } } },

/* ============ SÓCIOS E PL ============ */
{ id: "integralizacao-capital", c: "pl", t: "Abertura da empresa: subscrição e integralização do capital",
  k: "capital social integralizacao subscricao abertura empresa socio aporte",
  e: [
    { n: "Subscrição (contrato social)", p: ["D Capital a integralizar|PL", "C Capital social subscrito|PL"] },
    { n: "Integralização em dinheiro", p: ["D Bancos conta movimento|AC", "C Capital a integralizar|PL"] },
    { n: "Integralização com bens", p: ["D Imobilizado / Estoque|ANC", "C Capital a integralizar|PL"] }
  ],
  x: "Capital a integralizar é conta redutora do PL até o sócio efetivamente entregar o dinheiro/bem.",
  cpc: ["CPC 26"] },

{ id: "afac", c: "pl", t: "Adiantamento para futuro aumento de capital (AFAC)",
  k: "afac adiantamento futuro aumento capital aporte socio",
  p: ["D Bancos conta movimento|AC", "C AFAC|PL"],
  x: "Fica no PL se for irrevogável e o número de quotas for fixo; caso contrário, é passivo. Formalize o aumento de capital em seguida.",
  cpc: ["CPC 39"] },

{ id: "distribuicao-lucros", c: "pl", t: "Distribuição de lucros aos sócios",
  k: "distribuicao lucros dividendos socio retirada lucro pagar socio isento",
  e: [
    { n: "Deliberação", p: ["D Lucros acumulados / Reservas de lucros|PL", "C Lucros (dividendos) a distribuir|PC"] },
    { n: "Pagamento", p: ["D Lucros (dividendos) a distribuir|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Só distribua lucro apurado em balanço (ou balancete com escrituração). Desde 2026, lucros pagos por uma mesma empresa a uma mesma pessoa física acima de R$ 50 mil no mês sofrem IRRF de 10% sobre o total pago no mês (Lei 15.270/2025): C IRRF sobre lucros distribuídos a recolher. Confira as regras de transição para lucros apurados até 2025.",
  cpc: ["CPC 26", "CPC 24"],
  v: {
    simples: { x: "No Simples, sem escrituração contábil a isenção fica limitada à presunção do lucro menos o DAS; com escrituração, vale o lucro contábil." },
    presumido: { x: "Sem escrituração, a parcela isenta é limitada ao lucro presumido menos os tributos; com escrituração contábil completa, pode distribuir o lucro contábil." },
    terceiro: { x: "Entidade sem fins lucrativos NÃO distribui superávit." }
  } },

{ id: "retirada-socio", c: "pl", t: "Retirada do sócio / despesa pessoal paga pela empresa",
  k: "retirada socio despesa pessoal particular conta pessoal saque socio gasto pessoal",
  p: ["D Lucros a distribuir (se houver lucro deliberado) ou Créditos com sócios|PC", "C Bancos conta movimento|AC"],
  x: "Gasto pessoal NUNCA é despesa da empresa. Se não há lucro para cobrir, fica como crédito a receber do sócio (e pode ter efeito fiscal). Ideal: pró-labore + distribuição formal." },

{ id: "jcp", c: "pl", t: "Juros sobre capital próprio (JCP)",
  k: "jcp juros sobre capital proprio remuneracao acionista lucro real",
  e: [
    { n: "Crédito do JCP", p: ["D Lucros acumulados – JCP|PL", "C JCP a pagar (líquido)|PC", "C IRRF sobre JCP a recolher|PC"] }
  ],
  x: "Contabilmente o JCP é distribuição de resultado (PL – ICPC 08). Fiscalmente é dedutível no Lucro Real (exclusão no LALUR), limitado à TJLP sobre contas do PL e a 50% do lucro (ou das reservas). Confira a alíquota do IRRF vigente.",
  cpc: ["CPC 26"], v: { simples: { x: "Não aplicável no Simples." }, presumido: { x: "Sem vantagem fiscal no Presumido (não há dedução)." } } },

{ id: "aumento-capital-reservas", c: "pl", t: "Aumento de capital com lucros/reservas",
  k: "aumento capital reservas lucros capitalizacao",
  p: ["D Reservas de lucros / Lucros acumulados|PL", "C Capital social|PL"],
  x: "Exige alteração contratual/ata. Não envolve dinheiro." },

{ id: "retificacao-erro", c: "pl", t: "Retificação de erro de anos anteriores",
  k: "erro anos anteriores ajuste exercicios anteriores retificacao correcao balanco",
  p: ["D/C Lucros acumulados – ajustes de exercícios anteriores|PL", "C/D Conta do balanço que estava errada|-"],
  x: "Erro de exercício anterior é corrigido retrospectivamente contra o PL, sem passar pelo resultado do ano (CPC 23). Mudança de ESTIMATIVA (vida útil, PECLD) é prospectiva, no resultado.",
  cpc: ["CPC 23"] },

/* ============ IRPJ/CSLL E ENCERRAMENTO ============ */
{ id: "irpj-csll-presumido", c: "lucro", t: "IRPJ e CSLL no Lucro Presumido (trimestral)",
  k: "irpj csll presumido trimestral provisao imposto renda contribuicao social presuncao",
  e: [
    { n: "Provisão no trimestre", p: ["D IRPJ corrente|IR", "D CSLL corrente|IR", "C IRPJ a recolher|PC", "C CSLL a recolher|PC"] },
    { n: "Pagamento (quota única ou 3 quotas)", p: ["D IRPJ/CSLL a recolher|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Base = receita × presunção (IRPJ: 8% comércio/indústria, 16% transporte de passageiros, 32% serviços; CSLL: 12% ou 32%) + ganhos de capital e receitas financeiras. IRPJ 15% + adicional 10% sobre o que exceder R$ 60 mil no trimestre; CSLL 9%. Atenção: a partir de 2026 a LC 224/2025 elevou a presunção sobre a parcela da receita acima de R$ 5 milhões/ano — confira.",
  cpc: ["CPC 32"], v: { simples: { x: "No Simples o IRPJ/CSLL estão dentro do DAS." } } },

{ id: "irpj-csll-real", c: "lucro", t: "IRPJ e CSLL no Lucro Real (corrente e diferido)",
  k: "irpj csll lucro real lalur lacs diferido corrente adicao exclusao prejuizo fiscal",
  e: [
    { n: "Corrente", p: ["D IRPJ e CSLL correntes|IR", "C IRPJ e CSLL a recolher|PC"] },
    { n: "Diferido ativo (ex.: provisões indedutíveis)", p: ["D IR/CS diferidos – ativo|ANC", "C IRPJ e CSLL diferidos (receita)|IR"] },
    { n: "Diferido passivo (ex.: depreciação fiscal acelerada)", p: ["D IRPJ e CSLL diferidos (despesa)|IR", "C IR/CS diferidos – passivo|PNC"] }
  ],
  x: "Lucro real = lucro contábil + adições − exclusões − compensação de prejuízo (limite 30%). IRPJ 15% + 10% sobre o que exceder R$ 20 mil/mês; CSLL 9% (alíquotas maiores para financeiras). Diferido: diferenças temporárias × alíquota, ativo só se houver lucro tributável futuro provável.",
  cpc: ["CPC 32"] },

{ id: "apuracao-resultado", c: "lucro", t: "Encerramento do exercício: apuração do resultado",
  k: "encerramento apuracao resultado exercicio zerar receitas despesas are lucro prejuizo fechamento balanco",
  e: [
    { n: "1. Zerar receitas", p: ["D Contas de receita|REC", "C Apuração do resultado do exercício (ARE)|ARE"] },
    { n: "2. Zerar custos e despesas", p: ["D Apuração do resultado do exercício (ARE)|ARE", "C Contas de custos e despesas|DES"] },
    { n: "3a. Se LUCRO", p: ["D Apuração do resultado do exercício|ARE", "C Lucros acumulados|PL"] },
    { n: "3b. Se PREJUÍZO", p: ["D Prejuízos acumulados|PL", "C Apuração do resultado do exercício|ARE"] }
  ],
  x: "Antes de encerrar: concilie bancos, estoques, provisões (férias, 13º, PECLD), depreciação, tributos e IR/CS do período. Depois, destine o lucro.",
  cpc: ["CPC 26"],
  v: { terceiro: { x: "Na entidade sem fins lucrativos o resultado é superávit/déficit e vai para o Patrimônio social: D ARE / C Superávit acumulado (ITG 2002)." } } },

{ id: "destinacao-lucro", c: "lucro", t: "Destinação do lucro (reserva legal, reservas, dividendos)",
  k: "destinacao lucro reserva legal reservas dividendos minimo obrigatorio lucros acumulados",
  e: [
    { n: "Reserva legal (5% até 20% do capital)", p: ["D Lucros acumulados|PL", "C Reserva legal|PL"] },
    { n: "Dividendos/lucros a distribuir", p: ["D Lucros acumulados|PL", "C Dividendos a pagar|PC"] },
    { n: "Saldo retido", p: ["D Lucros acumulados|PL", "C Reserva de lucros (retenção/expansão)|PL"] }
  ],
  x: "Na S.A. o saldo de Lucros acumulados deve ser zerado (Lei 6.404, art. 202). Reserva legal: 5% do lucro líquido até 20% do capital (art. 193). Dividendo proposto acima do mínimo fica no PL até aprovação (ICPC 08).",
  cpc: ["CPC 26", "CPC 24"] },

/* ============ INVESTIMENTOS E CÂMBIO ============ */
{ id: "equivalencia-patrimonial", c: "invest", t: "Equivalência patrimonial (controlada/coligada)",
  k: "equivalencia patrimonial controlada coligada participacao societaria holding mep investimento",
  e: [
    { n: "Lucro da investida × % de participação", p: ["D Investimentos em controladas/coligadas|ANC", "C Resultado de equivalência patrimonial|OR"] },
    { n: "Dividendos declarados pela investida", p: ["D Dividendos a receber|AC", "C Investimentos em controladas/coligadas|ANC"] }
  ],
  x: "Dividendos recebidos de investida avaliada por equivalência REDUZEM o investimento (não são receita). Resultado de equivalência não é tributável (exclusão no LALUR).",
  cpc: ["CPC 18", "CPC 36"] },

{ id: "variacao-cambial", c: "invest", t: "Variação cambial (fornecedor/cliente em moeda estrangeira)",
  k: "variacao cambial dolar moeda estrangeira importacao exportacao cambio ativa passiva",
  e: [
    { n: "Dólar subiu – dívida em moeda estrangeira", p: ["D Variação cambial passiva|DF", "C Fornecedores estrangeiros|PC"] },
    { n: "Dólar caiu – dívida em moeda estrangeira", p: ["D Fornecedores estrangeiros|PC", "C Variação cambial ativa|RF"] }
  ],
  x: "Itens monetários em moeda estrangeira são atualizados pela taxa de fechamento em cada balanço (CPC 02). Fiscalmente, pode-se optar por regime de caixa ou competência para variações cambiais.",
  cpc: ["CPC 02"] },

{ id: "sinistro-seguro", c: "invest", t: "Sinistro: perda do bem e indenização do seguro",
  k: "sinistro seguro indenizacao perda bem acidente roubo veiculo",
  e: [
    { n: "Baixa do bem", p: ["D Perdas com sinistros|OD", "D Depreciação acumulada|RED", "C Imobilizado|ANC"] },
    { n: "Indenização confirmada pela seguradora", p: ["D Indenizações de seguros a receber|AC", "C Receita de indenizações de seguros|OR"] }
  ],
  x: "Só reconheça a indenização quando ela for praticamente certa (CPC 25 – ativo contingente).",
  cpc: ["CPC 25", "CPC 27"] },

/* ============ LOTEAMENTO / URBANISMO ============ */
{ id: "lot-aquisicao-gleba", c: "compras", t: "Compra da gleba/terreno para loteamento",
  k: "gleba terreno compra loteamento area imovel a comercializar estoque imobiliario",
  p: ["D Imóveis a comercializar – terrenos (estoque)|AC", "C Bancos / Contas a pagar por aquisição de terrenos|PC"],
  x: "Terreno para lotear e vender é ESTOQUE (CPC 16), não imobilizado. Inclua ITBI, escritura, registro e gastos de aquisição no custo. Parcela do terreno a pagar em mais de 12 meses vai para o não circulante.",
  cpc: ["CPC 16"], so: ["loteamento", "incorporacao"] },

{ id: "lot-permuta", c: "compras", t: "Permuta de terreno por lotes/unidades futuras",
  k: "permuta terreno lotes unidades futuras proprietario parceria loteamento",
  e: [
    { n: "Recebimento do terreno", p: ["D Imóveis a comercializar – terrenos (valor justo das unidades a entregar)|AC", "C Adiantamento de clientes – permuta|PC"] },
    { n: "Conforme a receita é reconhecida", p: ["D Adiantamento de clientes – permuta|PC", "C Receita de venda de lotes/imóveis|REC"] }
  ],
  x: "Permuta física: o terreno entra pelo valor justo dos lotes/unidades que serão entregues ao proprietário; o compromisso é um passivo (adiantamento) baixado conforme a receita é reconhecida (orientação da OCPC 01 e práticas do setor sob CPC 47).",
  cpc: ["CPC 47", "CPC 46"], so: ["loteamento", "incorporacao"] },

{ id: "lot-custos-infraestrutura", c: "compras", t: "Custos de infraestrutura do loteamento (obras, projetos, licenças)",
  k: "infraestrutura loteamento terraplenagem pavimentacao rede agua esgoto drenagem iluminacao licenciamento projeto custo obra",
  e: [
    { n: "Gastos da obra/projeto", p: ["D Imóveis a comercializar – loteamento em desenvolvimento|AC", "C Fornecedores|PC"] },
    { n: "Juros de financiamento do empreendimento", p: ["D Imóveis a comercializar – encargos financeiros|AC", "C Juros a pagar|PC"] }
  ],
  x: "Terraplenagem, redes, pavimentação, drenagem, projetos, licenças ambientais, áreas doadas ao município (vias, áreas verdes e institucionais) — tudo compõe o custo do empreendimento, rateado pelos lotes vendáveis (por área ou valor de venda). Juros do financiamento são capitalizados enquanto o empreendimento está em desenvolvimento (CPC 20). Despesas de vendas (stand, publicidade) NÃO entram no custo.",
  cpc: ["CPC 16", "CPC 20"], so: ["loteamento"] },

{ id: "lot-venda", c: "vendas", t: "Venda de lote (contrato de compra e venda)",
  k: "venda lote loteamento contrato compra venda receita lotes terreno parcelado urbanismo",
  e: [
    { n: "1. Receita (lote pronto ou pela % de obra)", p: ["D Clientes por venda de lotes – CP|AC", "D Clientes por venda de lotes – LP|ANC", "C Receita bruta de venda de lotes|REC"] },
    { n: "2. Custo do lote vendido", p: ["D Custo dos lotes vendidos|CUS", "C Imóveis a comercializar|AC"] },
    { n: "3. Tributos", p: ["D PIS/Cofins sobre vendas (correntes ou diferidos)|DED", "C PIS/Cofins a recolher / Tributos diferidos|PC"] }
  ],
  x: "Infraestrutura CONCLUÍDA: receita e custo integrais na venda (controle transferido). Infraestrutura EM ANDAMENTO: receita e custo reconhecidos ao longo do tempo pelo POC (custo incorrido ÷ custo orçado total), por analogia ao Ofício-Circular CVM/SNC/SEP 02/2018 e OCPC 04. Ex.: obra 60% → reconhece 60% da receita do lote vendido e 60% do custo orçado dele. Revise o custo orçado periodicamente.",
  cpc: ["CPC 47", "CPC 12", "CPC 16"],
  ex: "Lote vendido por R$ 200.000, custo orçado R$ 80.000, obra 50% concluída: D Clientes 100.000 / C Receita 100.000; D Custo dos lotes vendidos 40.000 / C Imóveis a comercializar 40.000. Os outros 50% entram conforme a obra avança.",
  so: ["loteamento"] },

{ id: "lot-correcao", c: "vendas", t: "Correção monetária e juros das parcelas de lotes",
  k: "correcao monetaria igpm ipca juros parcelas lote carteira recebiveis atualizacao",
  p: ["D Clientes por venda de lotes|AC", "C Receitas financeiras – atualização monetária e juros|RF"],
  x: "Reconheça mensalmente a atualização das parcelas pelo índice do contrato. Juros pré-fixados (Tabela Price) são apropriados pelo prazo; se houver AVP na venda, a apropriação do AVP também vai para receita financeira.",
  cpc: ["CPC 47", "CPC 12"], so: ["loteamento", "incorporacao"] },

{ id: "lot-distrato", c: "vendas", t: "Distrato / rescisão de venda de lote",
  k: "distrato rescisao cancelamento venda lote devolucao comprador inadimplente retomada lei 13786",
  e: [
    { n: "1. Cancelamento da venda", p: ["D Vendas canceladas (distratos)|DED", "C Clientes por venda de lotes (saldo a receber)|AC", "C Distratos a pagar ao comprador (valor a devolver)|PC", "C Outras receitas – retenção contratual por distrato|OR"] },
    { n: "2. Lote volta ao estoque", p: ["D Imóveis a comercializar|AC", "C Custo dos lotes vendidos|CUS"] },
    { n: "3. Devolução ao comprador", p: ["D Distratos a pagar|PC", "C Bancos conta movimento|AC"] }
  ],
  x: "Estorne a receita e o custo reconhecidos. O que a empresa retém (fruição, multa, despesas — limites da Lei 13.786/2018, art. 32-A da Lei 6.766/79) é receita. Antes do distrato, avalie a PECLD da carteira e baixe a provisão do contrato rescindido.",
  cpc: ["CPC 47", "CPC 48"], so: ["loteamento"] },

{ id: "lot-comissao", c: "vendas", t: "Comissão de corretagem na venda de lote/imóvel",
  k: "comissao corretagem corretor venda lote imovel custo obtencao contrato",
  e: [
    { n: "Pagamento", p: ["D Comissões a apropriar (custo para obter contrato)|AC", "C Bancos / Comissões a pagar|AC"] },
    { n: "Apropriação conforme a receita", p: ["D Despesas comerciais – comissões|DES", "C Comissões a apropriar|AC"] }
  ],
  x: "CPC 47: custos incrementais para obter o contrato são ativados se recuperáveis e apropriados no mesmo ritmo da receita (POC). Se a apropriação seria de até 1 ano, pode lançar direto em despesa. Se a comissão é paga pelo comprador diretamente ao corretor, não transita na empresa.",
  cpc: ["CPC 47"], so: ["loteamento", "incorporacao"] },

{ id: "lot-caucao", c: "compras", t: "Lotes caucionados ao município (garantia de obras)",
  k: "caucao lotes garantia prefeitura obras loteamento hipoteca",
  p: ["D (sem lançamento – os lotes continuam no estoque)|-", "C Divulgar em nota explicativa a garantia dada|-"],
  x: "A caução dá os lotes em garantia de execução da infraestrutura: não muda a propriedade nem o valor contábil. Controle os lotes caucionados (não podem ser vendidos até a liberação) e divulgue como ativo dado em garantia.",
  cpc: ["CPC 26"], so: ["loteamento"] },

/* ============ INCORPORAÇÃO ============ */
{ id: "inc-venda-unidade", c: "vendas", t: "Venda de unidade em construção (POC)",
  k: "incorporacao venda unidade apartamento planta poc percentual conclusao receita imobiliaria",
  e: [
    { n: "Receita pelo POC", p: ["D Clientes por incorporação de imóveis|AC", "C Receita de venda de imóveis|REC"] },
    { n: "Custo incorrido das unidades vendidas", p: ["D Custo dos imóveis vendidos|CUS", "C Imóveis em construção|AC"] },
    { n: "Recebido acima da receita reconhecida", p: ["D Clientes por incorporação|AC", "C Adiantamento de clientes|PC"] }
  ],
  x: "Receita = preço de venda × POC (custo incorrido ÷ custo orçado), conforme Ofício-Circular CVM/SNC/SEP 02/2018 para incorporação residencial no Brasil. Unidades em estoque não geram receita. Custo de terreno e encargos integram o custo orçado.",
  cpc: ["CPC 47", "CPC 16"], so: ["incorporacao"] },

/* ============ CONSTRUÇÃO (EMPREITADA) ============ */
{ id: "con-medicao", c: "vendas", t: "Medição de obra por empreitada (receita ao longo do tempo)",
  k: "medicao obra empreitada contrato construcao receita a faturar ativo de contrato poc",
  e: [
    { n: "Receita pelo progresso (ainda não faturada)", p: ["D Ativo de contrato – receita a faturar|AC", "C Receita de obras|REC"] },
    { n: "Faturamento da medição", p: ["D Clientes – medições faturadas|AC", "C Ativo de contrato – receita a faturar|AC"] },
    { n: "Custos da obra", p: ["D Custo das obras executadas|CUS", "C Fornecedores / Salários / Materiais|PC"] }
  ],
  x: "Contratos de construção são reconhecidos ao longo do tempo (CPC 47, substituto do antigo CPC 17). Se faturou mais do que executou, a diferença é passivo de contrato. Contrato com prejuízo esperado → provisão imediata (contrato oneroso – CPC 25).",
  cpc: ["CPC 47", "CPC 25"], so: ["construcao"] },

/* ============ AGRO ============ */
{ id: "agro-valor-justo", c: "invest", t: "Ativo biológico a valor justo (rebanho, lavoura)",
  k: "ativo biologico valor justo rebanho gado boi lavoura cultura cpc 29 agro",
  e: [
    { n: "Valorização", p: ["D Ativos biológicos|AC", "C Ganho na variação do valor justo de ativos biológicos|OR"] },
    { n: "Desvalorização", p: ["D Perda na variação do valor justo de ativos biológicos|OD", "C Ativos biológicos|AC"] }
  ],
  x: "CPC 29: ativos biológicos são medidos ao valor justo menos despesas de venda a cada balanço (salvo quando o valor justo não pode ser mensurado). Fiscalmente o ganho é diferido até a realização.",
  cpc: ["CPC 29", "CPC 46"], so: ["agro"] },

{ id: "agro-nascimento", c: "invest", t: "Nascimento de animais (bezerros)",
  k: "nascimento bezerro animais rebanho cria agro",
  p: ["D Ativos biológicos – rebanho|AC", "C Ganho no reconhecimento inicial de ativos biológicos|OR"],
  x: "O animal nascido é reconhecido pelo valor justo menos despesas de venda.",
  cpc: ["CPC 29"], so: ["agro"] },

{ id: "agro-colheita", c: "compras", t: "Colheita (produto agrícola vai para o estoque)",
  k: "colheita safra produto agricola estoque graos soja milho cafe",
  p: ["D Estoque de produtos agrícolas (valor justo na colheita)|AC", "C Ativos biológicos – cultura em formação|AC"],
  x: "No ponto de colheita o produto é medido ao valor justo menos despesas de venda; esse valor vira o “custo” para o CPC 16 dali em diante.",
  cpc: ["CPC 29", "CPC 16"], so: ["agro"] },

{ id: "agro-funrural", c: "compras", t: "Compra de produtor rural pessoa física (Funrural)",
  k: "funrural produtor rural pessoa fisica sub rogacao senar compra",
  p: ["D Estoque (valor bruto)|AC", "C Fornecedores – produtor rural (líquido)|PC", "C Funrural a recolher (sub-rogação)|PC"],
  x: "O adquirente PJ retém e recolhe a contribuição do produtor PF (sub-rogação), em geral 1,5% (1,2% previdência + 0,1% RAT + 0,2% SENAR), salvo opção do produtor pela folha. Confira a situação do produtor.",
  so: ["agro", "industria", "comercio"] },

/* ============ SAÚDE ============ */
{ id: "saude-convenio", c: "vendas", t: "Faturamento de convênios e glosas",
  k: "convenio plano de saude faturamento glosa tiss clinica hospital",
  e: [
    { n: "Atendimento realizado", p: ["D Convênios a receber|AC", "C Receita de serviços de saúde|REC"] },
    { n: "Estimativa/confirmação de glosa", p: ["D Glosas de convênios|DED", "C Convênios a receber (ou Provisão para glosas)|AC"] }
  ],
  x: "Glosas esperadas são contraprestação variável: estime com base no histórico (CPC 47) em vez de esperar o retorno do convênio.",
  cpc: ["CPC 47"], so: ["saude"] },

{ id: "saude-repasse", c: "pag", t: "Repasse a médicos/profissionais",
  k: "repasse medico profissional honorarios medicos clinica socio",
  p: ["D Custo dos serviços – honorários médicos|CUS", "C Repasses médicos a pagar|PC"],
  x: "Se a clínica é PRINCIPAL (controla o serviço e responde ao paciente), receita bruta e repasse como custo. Se é só AGENTE, a receita é apenas a sua margem/taxa (CPC 47).",
  cpc: ["CPC 47"], so: ["saude"] },

/* ============ TRANSPORTE ============ */
{ id: "transporte-frete", c: "vendas", t: "Prestação de serviço de frete (CT-e)",
  k: "frete cte transporte carga receita frete icms transportadora",
  e: [
    { n: "Receita", p: ["D Clientes|AC", "C Receita de fretes|REC"] },
    { n: "ICMS sobre o frete", p: ["D ICMS sobre fretes|DED", "C ICMS a recolher|PC"] }
  ],
  x: "Transporte intermunicipal e interestadual = ICMS; transporte dentro do município = ISS. Vale-pedágio não integra a receita.",
  cpc: ["CPC 47"], so: ["transporte"] },

{ id: "transporte-combustivel", c: "pag", t: "Combustível e manutenção da frota",
  k: "combustivel diesel frota manutencao pneus veiculos transporte custo",
  p: ["D Custo dos serviços – combustíveis / manutenção|CUS", "C Fornecedores / Cartão frota|PC"],
  x: "Na transportadora são custos do serviço (não despesas administrativas). No Lucro Real, geram crédito de PIS/Cofins como insumo.",
  so: ["transporte"] },

/* ============ ALIMENTAÇÃO ============ */
{ id: "delivery-app", c: "vendas", t: "Vendas por aplicativo de delivery",
  k: "delivery aplicativo app plataforma comissao repasse venda online",
  e: [
    { n: "Venda", p: ["D Contas a receber – aplicativos|AC", "C Receita bruta de vendas|REC"] },
    { n: "Repasse líquido", p: ["D Bancos conta movimento|AC", "D Comissões de plataformas de delivery|DES", "C Contas a receber – aplicativos|AC"] }
  ],
  x: "A receita é o valor total pago pelo cliente pelo produto; a comissão da plataforma é despesa comercial. Taxa de entrega cobrada pela plataforma (e que fica com ela) não é sua receita.",
  cpc: ["CPC 47"], so: ["alimentacao"] },

/* ============ TERCEIRO SETOR ============ */
{ id: "ter-doacao", c: "receb", t: "Doação recebida (entidade sem fins lucrativos)",
  k: "doacao recebida ong entidade terceiro setor sem fins lucrativos itg 2002",
  e: [
    { n: "Sem restrição de uso", p: ["D Bancos conta movimento|AC", "C Receita de doações|REC"] },
    { n: "Vinculada a projeto", p: ["D Bancos – recursos vinculados|AC", "C Recursos de projetos a realizar|PC"] },
    { n: "Conforme executa o projeto", p: ["D Recursos de projetos a realizar|PC", "C Receita de projetos/subvenções|REC"] }
  ],
  x: "ITG 2002 (R1): recursos com restrição ficam no passivo até cumprir as condições. Trabalho voluntário e gratuidades são reconhecidos pelo valor justo.",
  cpc: ["CPC 07"], so: ["terceiro"] }
];
