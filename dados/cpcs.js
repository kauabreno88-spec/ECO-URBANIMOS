/* Guia Contábil CPC — normas (resumos para consulta rápida; o texto oficial está em cpc.org.br)
   s: "vigente" | "revogado"   r: resumo   p: pontos-chave   n: nichos onde pesa mais */

window.CPCS = [
{ cod: "CPC 00", nome: "Estrutura Conceitual para Relatório Financeiro", s: "vigente", nbc: "NBC TG Estrutura Conceitual",
  r: "Base de todas as normas: objetivo das demonstrações, características da informação útil e definições de ativo, passivo, PL, receita e despesa.",
  p: ["Ativo = recurso econômico presente controlado pela entidade, resultado de evento passado.", "Passivo = obrigação presente de transferir recurso econômico.", "Características fundamentais: relevância e representação fidedigna; de melhoria: comparabilidade, verificabilidade, tempestividade e compreensibilidade.", "Regime de competência e continuidade como pressupostos."] },

{ cod: "CPC 01", nome: "Redução ao Valor Recuperável de Ativos (impairment)", s: "vigente", nbc: "NBC TG 01",
  r: "Garante que nenhum ativo fique registrado acima do valor que pode ser recuperado pelo uso ou pela venda.",
  p: ["Verifique indícios de desvalorização em toda data de balanço.", "Valor recuperável = maior entre valor justo líquido de despesa de venda e valor em uso (fluxo de caixa descontado).", "Ágio e intangível de vida indefinida: teste anual obrigatório.", "Perda de ágio nunca é revertida."] },

{ cod: "CPC 02", nome: "Efeitos das Mudanças nas Taxas de Câmbio e Conversão de Demonstrações", s: "vigente", nbc: "NBC TG 02",
  r: "Como registrar transações em moeda estrangeira e converter demonstrações de investidas no exterior.",
  p: ["Transação registrada pela taxa da data.", "Itens monetários (clientes, fornecedores, empréstimos) atualizados pela taxa de fechamento → variação cambial no resultado.", "Itens não monetários (estoque, imobilizado) ficam pela taxa histórica.", "Defina a moeda funcional da entidade."] },

{ cod: "CPC 03", nome: "Demonstração dos Fluxos de Caixa (DFC)", s: "vigente", nbc: "NBC TG 03",
  r: "Mostra de onde veio e para onde foi o dinheiro, separado em atividades operacionais, de investimento e de financiamento.",
  p: ["Método direto ou indireto (indireto parte do lucro líquido).", "Equivalentes de caixa: aplicações de liquidez imediata e risco insignificante.", "Juros pagos/recebidos e dividendos: escolha consistente da classificação.", "Obrigatória para companhias e entidades com PL acima de R$ 2 milhões (Lei 6.404)."] },

{ cod: "CPC 04", nome: "Ativo Intangível", s: "vigente", nbc: "NBC TG 04",
  r: "Reconhecimento de softwares, marcas, patentes, licenças e gastos de desenvolvimento.",
  p: ["Pesquisa = sempre despesa.", "Desenvolvimento = ativo só se cumprir todos os critérios (viabilidade técnica, intenção, capacidade, benefício, recursos, mensuração).", "Vida útil definida → amortiza; indefinida → só teste de impairment.", "Marcas e carteira de clientes gerados internamente NÃO são ativados."], n: ["tecnologia"] },

{ cod: "CPC 05", nome: "Divulgação sobre Partes Relacionadas", s: "vigente", nbc: "NBC TG 05",
  r: "Exige divulgar transações e saldos com sócios, administradores, empresas do grupo e familiares próximos.",
  p: ["Divulgue natureza da relação, valores, saldos, garantias e condições.", "Remuneração do pessoal-chave da administração deve ser divulgada.", "Mútuos com sócios e empresas do grupo entram aqui."] },

{ cod: "CPC 06", nome: "Arrendamentos", s: "vigente", nbc: "NBC TG 06 (R3)", ifrs: "IFRS 16",
  r: "O arrendatário reconhece quase todos os aluguéis/leasings no balanço: ativo de direito de uso e passivo de arrendamento.",
  p: ["Isenções: contratos de até 12 meses e ativos de baixo valor → despesa direta.", "Passivo = valor presente das parcelas pela taxa incremental de empréstimo.", "No resultado: depreciação do direito de uso + juros (a despesa de aluguel some).", "Arrendador continua classificando em operacional ou financeiro.", "CPC PME (seção 20) mantém o modelo antigo (aluguel operacional = despesa)."], n: ["comercio", "servicos", "saude", "alimentacao"] },

{ cod: "CPC 07", nome: "Subvenção e Assistência Governamentais", s: "vigente", nbc: "NBC TG 07",
  r: "Tratamento de incentivos e subvenções do governo (inclusive incentivos fiscais de ICMS).",
  p: ["Reconhecida no resultado na medida em que os custos que ela compensa são reconhecidos.", "Só reconheça quando houver segurança de que as condições serão cumpridas.", "Subvenção ligada a ativo: apropriada ao resultado junto com a depreciação do ativo.", "Tratamento fiscal da subvenção para investimento mudou com a Lei 14.789/2023."], n: ["terceiro", "industria"] },

{ cod: "CPC 08", nome: "Custos de Transação e Prêmios na Emissão de Títulos", s: "vigente", nbc: "NBC TG 08",
  r: "Custos para captar recursos (empréstimos, debêntures, ações) são deduzidos do valor captado e apropriados ao longo do prazo.",
  p: ["IOF, tarifas, comissões e honorários de captação reduzem o passivo inicial.", "Apropriação pela taxa efetiva de juros.", "Custos de emissão de ações: redução do PL."] },

{ cod: "CPC 09", nome: "Demonstração do Valor Adicionado (DVA)", s: "vigente", nbc: "NBC TG 09",
  r: "Mostra a riqueza gerada pela empresa e como foi distribuída (pessoal, governo, financiadores e sócios).",
  p: ["Obrigatória para companhias abertas.", "Valor adicionado = receitas − insumos adquiridos de terceiros − depreciação + valor recebido em transferência."] },

{ cod: "CPC 10", nome: "Pagamento Baseado em Ações", s: "vigente", nbc: "NBC TG 10",
  r: "Planos de opções de ações e remunerações liquidadas em ações ou em caixa com base no valor da ação.",
  p: ["Liquidado em ações: despesa ao valor justo na data da outorga, durante o período de aquisição (vesting).", "Liquidado em caixa: passivo remensurado a cada data."] },

{ cod: "CPC 11", nome: "Contratos de Seguro", s: "revogado", nbc: "—",
  r: "Substituído pelo CPC 50 (IFRS 17) para períodos a partir de 2023.", p: ["Consulte o CPC 50."] },

{ cod: "CPC 12", nome: "Ajuste a Valor Presente (AVP)", s: "vigente", nbc: "NBC TG 12",
  r: "Ativos e passivos de longo prazo (e relevantes de curto prazo) sem juros explícitos ou com juros fora do mercado devem ser trazidos a valor presente.",
  p: ["Taxa: a que reflete o valor do dinheiro no tempo e os riscos do item.", "A diferença é apropriada como receita/despesa financeira pelo prazo.", "Muito relevante em vendas parceladas de lotes e imóveis."], n: ["loteamento", "incorporacao"] },

{ cod: "CPC 13", nome: "Adoção Inicial da Lei 11.638/07 e da MP 449/08", s: "vigente", nbc: "NBC TG 13",
  r: "Norma de transição usada na primeira adoção das mudanças da Lei 11.638/2007. Uso histórico.",
  p: ["Aplicada nas demonstrações de 2008."] },

{ cod: "CPC 14", nome: "Instrumentos Financeiros (Fase I)", s: "revogado", nbc: "—",
  r: "Revogado; conteúdo absorvido pelos CPCs 38/39/40 e depois pelo CPC 48.", p: ["Consulte CPC 39, 40 e 48."] },

{ cod: "CPC 15", nome: "Combinação de Negócios", s: "vigente", nbc: "NBC TG 15",
  r: "Aquisição de controle de outro negócio: ativos e passivos a valor justo, apuração de ágio (goodwill) ou ganho por compra vantajosa.",
  p: ["Método de aquisição: identificar adquirente, data, mensurar ativos líquidos a valor justo.", "Ágio = contraprestação − valor justo dos ativos líquidos.", "Ágio não é amortizado contabilmente (só impairment)."] },

{ cod: "CPC 16", nome: "Estoques", s: "vigente", nbc: "NBC TG 16",
  r: "Como medir estoques: custo (aquisição, transformação e outros para trazê-los à condição atual) ou valor realizável líquido, dos dois o menor.",
  p: ["Custo inclui preço, frete, seguros e tributos não recuperáveis; exclui tributos recuperáveis e descontos.", "Métodos: PEPS ou custo médio (UEPS proibido).", "Indústria: custeio por absorção, com custos fixos pela capacidade normal.", "Terrenos e imóveis para venda (loteamento/incorporação) são estoque."], n: ["comercio", "industria", "loteamento", "incorporacao", "alimentacao"] },

{ cod: "CPC 17", nome: "Contratos de Construção", s: "revogado", nbc: "—",
  r: "Revogado com a entrada do CPC 47 (2018). Contratos de construção seguem agora o CPC 47.", p: ["Consulte o CPC 47."] },

{ cod: "CPC 18", nome: "Investimento em Coligada, Controlada e Empreendimento Controlado em Conjunto", s: "vigente", nbc: "NBC TG 18",
  r: "Método da equivalência patrimonial para participações com influência significativa ou controle (nas individuais).",
  p: ["Influência significativa presumida a partir de 20% do capital votante.", "Investimento ajustado pela participação no lucro da investida.", "Dividendos recebidos reduzem o investimento.", "Lucros não realizados entre as empresas são eliminados."], n: ["imobiliaria"] },

{ cod: "CPC 19", nome: "Negócios em Conjunto", s: "vigente", nbc: "NBC TG 19",
  r: "Classifica acordos de controle conjunto em operação em conjunto (reconhece sua parte dos ativos/passivos) ou joint venture (equivalência).",
  p: ["SPEs e SCPs de empreendimentos imobiliários frequentemente se enquadram aqui.", "Análise depende dos direitos sobre ativos e obrigações por passivos."], n: ["incorporacao", "loteamento"] },

{ cod: "CPC 20", nome: "Custos de Empréstimos", s: "vigente", nbc: "NBC TG 20",
  r: "Juros de empréstimos atribuíveis a ativos qualificáveis (que demoram para ficar prontos) são capitalizados no custo do ativo.",
  p: ["Ativos qualificáveis: obras, empreendimentos imobiliários, estoques de longa maturação.", "Capitalização começa com gastos e atividades em andamento e termina quando o ativo está pronto.", "Empréstimos genéricos: taxa média ponderada."], n: ["loteamento", "incorporacao", "construcao"] },

{ cod: "CPC 21", nome: "Demonstração Intermediária", s: "vigente", nbc: "NBC TG 21",
  r: "Conteúdo mínimo das demonstrações trimestrais/intermediárias (ITR).",
  p: ["Mesmas políticas contábeis das anuais.", "Notas explicativas resumidas, focando em eventos relevantes do período."] },

{ cod: "CPC 22", nome: "Informações por Segmento", s: "vigente", nbc: "NBC TG 22",
  r: "Companhias abertas divulgam resultados por segmento operacional, como a administração os acompanha.",
  p: ["Segmentos reportáveis acima de 10% de receita, resultado ou ativos."] },

{ cod: "CPC 23", nome: "Políticas Contábeis, Mudança de Estimativa e Retificação de Erro", s: "vigente", nbc: "NBC TG 23",
  r: "Diz como tratar mudança de política (retrospectiva), mudança de estimativa (prospectiva) e correção de erro (retrospectiva).",
  p: ["Erro de ano anterior: ajusta lucros acumulados e reapresenta comparativos.", "Mudança de estimativa (vida útil, PECLD, provisões): efeito no resultado do período atual e futuros.", "Divulgue natureza e efeitos."] },

{ cod: "CPC 24", nome: "Evento Subsequente", s: "vigente", nbc: "NBC TG 24",
  r: "Fatos entre a data do balanço e a autorização para emissão das demonstrações.",
  p: ["Evento que evidencia condição já existente na data do balanço → ajusta (ex.: falência de cliente).", "Evento que surge depois → só divulga (ex.: incêndio após o balanço).", "Dividendos declarados após o balanço não são passivo na data do balanço."] },

{ cod: "CPC 25", nome: "Provisões, Passivos Contingentes e Ativos Contingentes", s: "vigente", nbc: "NBC TG 25",
  r: "Quando registrar provisões (processos, garantias, contratos onerosos, desmontagem) e quando só divulgar.",
  p: ["Provisão: obrigação presente + saída provável + estimativa confiável.", "Possível → divulga; remota → nada.", "Ativo contingente só é reconhecido quando praticamente certo.", "Contrato oneroso: provisione a perda imediatamente."] },

{ cod: "CPC 26", nome: "Apresentação das Demonstrações Contábeis", s: "vigente", nbc: "NBC TG 26",
  r: "Estrutura e conteúdo mínimo do balanço, DRE, DRA (resultado abrangente), DMPL e notas explicativas.",
  p: ["Separe circulante e não circulante (12 meses).", "Não compense ativos com passivos nem receitas com despesas, salvo previsão.", "Notas explicativas: políticas, julgamentos e detalhes relevantes.", "Será substituído pelo novo pronunciamento baseado na IFRS 18 (vigência prevista para 2027) — acompanhe."] },

{ cod: "CPC 27", nome: "Ativo Imobilizado", s: "vigente", nbc: "NBC TG 27",
  r: "Reconhecimento, custo, depreciação e baixa de bens usados nas operações por mais de um período.",
  p: ["Custo inclui gastos para colocar o ativo em funcionamento e estimativa de desmontagem.", "Depreciação pela vida útil econômica e valor residual, revisados anualmente.", "Componentes relevantes com vidas diferentes depreciam separadamente.", "Terrenos não depreciam."] },

{ cod: "CPC 28", nome: "Propriedade para Investimento", s: "vigente", nbc: "NBC TG 28",
  r: "Imóveis mantidos para renda ou valorização (não para uso nem venda no curso normal).",
  p: ["Mensuração posterior: método do custo ou do valor justo (escolha de política).", "Mudança de uso → transferência entre imobilizado, estoque e propriedade para investimento.", "Típico de holdings patrimoniais."], n: ["imobiliaria"] },

{ cod: "CPC 29", nome: "Ativo Biológico e Produto Agrícola", s: "vigente", nbc: "NBC TG 29",
  r: "Animais e plantas vivos medidos ao valor justo menos despesas de venda; produto agrícola medido assim no ponto da colheita.",
  p: ["Variações do valor justo vão para o resultado.", "Plantas portadoras (café, laranja, cana-planta) são imobilizado (CPC 27).", "Após a colheita, o produto segue o CPC 16."], n: ["agro"] },

{ cod: "CPC 30", nome: "Receitas", s: "revogado", nbc: "—",
  r: "Revogado em 2018 pelo CPC 47.", p: ["Consulte o CPC 47."] },

{ cod: "CPC 31", nome: "Ativo Não Circulante Mantido para Venda e Operação Descontinuada", s: "vigente", nbc: "NBC TG 31",
  r: "Ativos cuja recuperação será principalmente pela venda (altamente provável em 12 meses).",
  p: ["Medidos pelo menor entre valor contábil e valor justo − despesas de venda.", "Deixam de ser depreciados.", "Operação descontinuada: resultado apresentado separadamente na DRE."] },

{ cod: "CPC 32", nome: "Tributos sobre o Lucro", s: "vigente", nbc: "NBC TG 32",
  r: "IRPJ e CSLL correntes e diferidos (diferenças temporárias e prejuízos fiscais).",
  p: ["Diferido = diferença temporária × alíquota.", "Ativo diferido só com expectativa provável de lucro tributável futuro.", "ICPC 22 trata de incertezas sobre tratamento tributário.", "Comum em: provisões indedutíveis, AVP, valor justo, venda imobiliária a prazo."], n: ["loteamento", "incorporacao"] },

{ cod: "CPC 33", nome: "Benefícios a Empregados", s: "vigente", nbc: "NBC TG 33",
  r: "Salários, férias, 13º, PLR, planos de pensão e outros benefícios.",
  p: ["Benefícios de curto prazo: reconhecidos quando o serviço é prestado (provisões de férias e 13º).", "PLR/bônus: quando há obrigação e estimativa confiável.", "Planos de benefício definido: cálculo atuarial, ganhos/perdas atuariais em outros resultados abrangentes."] },

{ cod: "CPC 35", nome: "Demonstrações Separadas", s: "vigente", nbc: "NBC TG 35",
  r: "Demonstrações da controladora como entidade, com investimentos ao custo, valor justo ou equivalência.",
  p: ["No Brasil, nas individuais, controladas seguem a equivalência patrimonial."] },

{ cod: "CPC 36", nome: "Demonstrações Consolidadas", s: "vigente", nbc: "NBC TG 36",
  r: "Quando há controle, apresenta-se o grupo como uma só entidade.",
  p: ["Controle = poder + exposição a retornos variáveis + capacidade de usar o poder.", "Eliminar saldos e transações entre as empresas do grupo.", "Participação de não controladores no PL."] },

{ cod: "CPC 37", nome: "Adoção Inicial das Normas Internacionais de Contabilidade", s: "vigente", nbc: "NBC TG 37",
  r: "Regras para a primeira adoção das IFRS completas.", p: ["Uso histórico na transição de 2010."] },

{ cod: "CPC 38", nome: "Instrumentos Financeiros: Reconhecimento e Mensuração", s: "revogado", nbc: "—",
  r: "Substituído pelo CPC 48 (IFRS 9) a partir de 2018.", p: ["Consulte o CPC 48."] },

{ cod: "CPC 39", nome: "Instrumentos Financeiros: Apresentação", s: "vigente", nbc: "NBC TG 39",
  r: "Distingue passivo financeiro de instrumento patrimonial e regras de compensação.",
  p: ["Se há obrigação contratual de entregar caixa → passivo, não PL.", "Ações em tesouraria reduzem o PL.", "Compensação só com direito legal e intenção de liquidar pelo líquido."] },

{ cod: "CPC 40", nome: "Instrumentos Financeiros: Evidenciação", s: "vigente", nbc: "NBC TG 40",
  r: "Divulgações sobre riscos de crédito, liquidez e mercado e sobre valor justo de instrumentos financeiros.",
  p: ["Análise de sensibilidade de riscos de mercado.", "Prazos de vencimento dos passivos financeiros."] },

{ cod: "CPC 41", nome: "Resultado por Ação", s: "vigente", nbc: "NBC TG 41",
  r: "Cálculo do lucro por ação básico e diluído (companhias abertas).", p: ["Lucro atribuível aos acionistas ÷ média ponderada de ações."] },

{ cod: "CPC 43", nome: "Adoção Inicial dos Pronunciamentos Técnicos CPC 15 a 41", s: "vigente", nbc: "NBC TG 43",
  r: "Norma de transição para a adoção dos pronunciamentos 15 a 41.", p: ["Uso histórico."] },

{ cod: "CPC 44", nome: "Demonstrações Combinadas", s: "vigente", nbc: "NBC TG 44",
  r: "Demonstrações de entidades sob controle comum apresentadas juntas, sem relação de controladora.", p: ["Útil para grupos familiares e SPEs sob mesmo controle."] },

{ cod: "CPC 45", nome: "Divulgação de Participações em Outras Entidades", s: "vigente", nbc: "NBC TG 45",
  r: "Divulgações sobre controladas, coligadas, negócios em conjunto e entidades estruturadas.", p: ["Julgamentos sobre controle e influência devem ser explicados."] },

{ cod: "CPC 46", nome: "Mensuração do Valor Justo", s: "vigente", nbc: "NBC TG 46",
  r: "Define valor justo e como mensurá-lo, com hierarquia de níveis 1, 2 e 3.",
  p: ["Valor justo = preço de venda de ativo/transferência de passivo entre participantes do mercado.", "Nível 1: preço cotado; Nível 2: dados observáveis; Nível 3: dados não observáveis.", "Usado em ativos biológicos, propriedades para investimento, permutas e instrumentos financeiros."] },

{ cod: "CPC 47", nome: "Receita de Contrato com Cliente", s: "vigente", nbc: "NBC TG 47", ifrs: "IFRS 15",
  r: "A norma de receitas: reconhecer receita quando (ou à medida que) a obrigação de desempenho é cumprida, pelo valor da contraprestação esperada.",
  p: ["Modelo de 5 passos: 1) identificar o contrato; 2) obrigações de desempenho; 3) preço; 4) alocar o preço; 5) reconhecer quando cumprir.", "Receita ao longo do tempo (obras, serviços contínuos, POC imobiliário) ou em um momento (entrega).", "Contraprestação variável (descontos, glosas, devoluções) estimada.", "Componente de financiamento significativo → separa juros.", "Principal x agente: agente reconhece só a comissão.", "Custos para obter contrato (comissões) podem ser ativados."], n: ["loteamento", "incorporacao", "construcao", "tecnologia", "saude", "servicos"] },

{ cod: "CPC 48", nome: "Instrumentos Financeiros", s: "vigente", nbc: "NBC TG 48", ifrs: "IFRS 9",
  r: "Classificação e mensuração de ativos e passivos financeiros, perdas esperadas de crédito e contabilidade de hedge.",
  p: ["Ativos financeiros: custo amortizado, valor justo por outros resultados abrangentes ou valor justo pelo resultado.", "Perdas de crédito ESPERADAS (não só incorridas): matriz de provisão para clientes.", "Baixa de recebíveis só se transferir substancialmente riscos e benefícios.", "Empréstimos ao custo amortizado pela taxa efetiva."] },

{ cod: "CPC 49", nome: "Contabilização e Relatório Contábil de Planos de Benefícios de Aposentadoria", s: "vigente", nbc: "NBC TG 49",
  r: "Demonstrações dos próprios planos de previdência (fundos de pensão).", p: ["Aplicável às entidades de planos de aposentadoria."] },

{ cod: "CPC 50", nome: "Contratos de Seguro", s: "vigente", nbc: "NBC TG 50", ifrs: "IFRS 17",
  r: "Mensuração de contratos de seguro pelas seguradoras (blocos de fluxos de caixa, ajuste de risco e margem contratual).", p: ["Vigente desde 2023 para seguradoras."] },

{ cod: "CPC PME (R1)", nome: "Contabilidade para Pequenas e Médias Empresas", s: "vigente", nbc: "NBC TG 1000",
  r: "Versão simplificada para empresas sem obrigação pública de prestação de contas (a maioria das Ltdas.).",
  p: ["35 seções em um só documento.", "Arrendamento operacional continua como despesa de aluguel.", "Ágio e intangível de vida indefinida são amortizados (vida útil até 10 anos se não estimável).", "Menos divulgações exigidas."], n: ["comercio", "servicos", "alimentacao", "saude"] },

{ cod: "ITG 1000", nome: "Modelo Contábil para Microempresa e Empresa de Pequeno Porte", s: "vigente", nbc: "ITG 1000",
  r: "Modelo ainda mais simples para ME/EPP: balanço, DRE e notas explicativas mínimas.", p: ["Escrituração por regime de competência continua obrigatória.", "Plano de contas simplificado sugerido."] },

{ cod: "ITG 2002 (R1)", nome: "Entidade sem Finalidade de Lucros", s: "vigente", nbc: "ITG 2002",
  r: "Regras específicas para ONGs, associações, fundações e entidades do terceiro setor.",
  p: ["Resultado é superávit/déficit; PL é patrimônio social.", "Doações com restrição ficam no passivo até cumprir condições.", "Trabalho voluntário reconhecido pelo valor justo.", "Gratuidades e renúncias fiscais divulgadas em nota."], n: ["terceiro"] },

{ cod: "ICPC 01", nome: "Contratos de Concessão", s: "vigente", nbc: "ITG 01",
  r: "Concessionárias de serviços públicos: modelo de ativo financeiro e/ou ativo intangível.", p: ["A infraestrutura não é imobilizado do concessionário."] },

{ cod: "ICPC 08", nome: "Contabilização da Proposta de Pagamento de Dividendos", s: "vigente", nbc: "ITG 08",
  r: "Dividendo mínimo obrigatório é passivo; o que excede o mínimo fica no PL até aprovação.", p: ["JCP imputado ao dividendo segue a mesma lógica."] },

{ cod: "ICPC 10", nome: "Aplicação Inicial ao Imobilizado e Propriedade para Investimento", s: "vigente", nbc: "ITG 10",
  r: "Revisão de vida útil e custo atribuído (deemed cost) na adoção inicial.", p: ["Uso histórico; reforça revisão periódica da vida útil."] },

{ cod: "ICPC 22", nome: "Incerteza sobre Tratamento de Tributos sobre o Lucro", s: "vigente", nbc: "ITG 22",
  r: "Quando há dúvida se o Fisco aceitará um tratamento tributário, avalie a probabilidade e reflita no IR/CS.", p: ["Se não for provável que o Fisco aceite, mensure pelo valor mais provável ou valor esperado."] },

{ cod: "OCPC 01 (R1)", nome: "Entidades de Incorporação Imobiliária", s: "vigente", nbc: "—",
  r: "Orientações sobre custos, permutas, juros capitalizados e apresentação para incorporadoras.", p: ["Terrenos e imóveis em construção são estoque.", "Permuta física pelo valor justo.", "Custos de propaganda e stand de vendas não integram o custo do imóvel."], n: ["incorporacao", "loteamento"] },

{ cod: "OCPC 04", nome: "Aplicação de Interpretação às Entidades de Incorporação Imobiliária Brasileiras", s: "vigente", nbc: "—",
  r: "Base da discussão sobre reconhecimento de receita ao longo da obra (POC) nas incorporadoras; complementada pelo Ofício-Circular CVM/SNC/SEP 02/2018 após o CPC 47.", p: ["Contratos irretratáveis no Brasil sustentam a receita ao longo do tempo."], n: ["incorporacao", "loteamento"] }
];
