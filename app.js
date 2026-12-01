/* KWIK · Guia Contábil CPC — aplicação (sem dependências) */
(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const { LANC, CPCS, NICHOS, REGIMES, GRUPOS, CATEGORIAS: CATS, CONTAS, GRUPO_META: GM } = window;
  const nichoInfo = id => NICHOS.find(n => n.id === id) || REGIMES.find(r => r.id === id) || { nome: id, ic: "" };
  const nichoNome = id => nichoInfo(id).nome;
  const catNome = id => (CATS.find(c => c.id === id) || { nome: id }).nome;
  const esc = s => (s == null ? "" : String(s)).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const brl = v => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const num = v => (v || v === 0) && v !== null ? v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
  const lerValor = s => { s = (s || "").replace(/[^\d,.-]/g, ""); if (!s) return null; if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); const n = parseFloat(s); return isNaN(n) ? null : Math.round(n * 100) / 100; };

  const ls = {
    get(k, d) { try { const v = localStorage.getItem("guiacpc:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("guiacpc:" + k, JSON.stringify(v)); } catch (e) {} }
  };

  let chave = 1;
  const novaLinha = (t, extra) => Object.assign({ k: chave++, t, txt: "", cid: null, g: null, v: null }, extra || {});
  const st = {
    aba: "lanc", q: "", cat: "todas",
    nicho: ls.get("nicho", "geral"), regime: ls.get("regime", "todos"),
    fav: new Set(ls.get("fav", [])),
    sim: (ls.get("sim", null) || [{ t: "D" }, { t: "C" }]).map(l => novaLinha(l.t, { txt: l.txt || "", cid: l.cid || null, g: l.g || null, v: l.v == null ? null : l.v }))
  };

  /* ====================== BUSCA DE LANÇAMENTOS ====================== */
  const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9%]+/g, " ").trim();
  const STOP = new Set("de do da dos das o a os as e em no na nos nas um uma uns umas com para pra por como que qual quais ao aos se ou meu minha lancamento lancamentos lancar fazer faco contabilizar contabilizacao contabil registro registrar sobre quando onde".split(" "));
  const SINON = [
    ["recebimento", "receber", "recebi", "recebeu", "recebido"],
    ["pagamento", "pagar", "paguei", "pagou", "quitar", "quitacao"],
    ["venda", "vender", "vendi", "vendas", "faturamento", "faturar", "faturei"],
    ["compra", "comprar", "comprei", "aquisicao", "adquiri"],
    ["salario", "folha", "funcionario", "empregado", "holerite"],
    ["imposto", "tributo", "tributos", "impostos", "guia", "darf"],
    ["aluguel", "locacao", "arrendamento", "alugar"],
    ["emprestimo", "financiamento", "mutuo"],
    ["socio", "socios", "dono", "proprietario"],
    ["lucro", "lucros", "dividendo", "dividendos"],
    ["lote", "lotes", "loteamento", "gleba"],
    ["cliente", "clientes", "duplicata"],
    ["fornecedor", "fornecedores"],
    ["devolucao", "devolver", "devolveu", "devolvido"],
    ["deprecia", "depreciacao", "depreciar"],
    ["banco", "bancos", "extrato"],
    ["cartao", "maquininha"],
    ["estoque", "mercadoria", "mercadorias", "inventario"],
    ["perda", "prejuizo", "calote", "inadimplencia"]
  ];
  const raiz = w => (w.length >= 9 ? w.slice(0, 7) : w.length > 6 ? w.slice(0, 6) : w);
  const synMap = {};
  SINON.forEach(g => g.forEach(w => { const r = raiz(w); synMap[r] = synMap[r] || new Set(); g.forEach(x => synMap[r].add(raiz(x))); }));

  const partidasDe = l => (l.e ? l.e.flatMap(e => e.p) : l.p || []);
  LANC.forEach(l => {
    const varTxt = Object.values(l.v || {}).map(v => (v.x || "") + " " + (v.p || []).join(" ") + " " + (v.e || []).flatMap(e => e.p).join(" ")).join(" ");
    l._f = [
      [5, norm(l.t).split(" ")],
      [3, norm(l.k + " " + (l.cpc || []).join(" ") + " " + (l.so || []).map(nichoNome).join(" ")).split(" ")],
      [2, norm(partidasDe(l).join(" ") + " " + catNome(l.c)).split(" ")],
      [1, norm(l.x + " " + (l.ex || "") + " " + varTxt).split(" ")]
    ];
  });
  const tokens = q => norm(q).split(" ").filter(w => w && !STOP.has(w));
  function pontua(l, toks) {
    let soma = 0, achou = 0;
    const casa = (w, a) => (/^\d+$/.test(a) ? w === a : w.startsWith(a));
    for (const t of toks) {
      const r0 = raiz(t);
      const sins = synMap[r0] ? [...synMap[r0]].filter(a => a !== r0 && a.length >= 3) : [];
      let melhor = 0;
      for (const [peso, palavras] of l._f) {
        if (peso <= melhor) continue;
        let p = 0;
        for (const w of palavras) {
          if (!w) continue;
          if (casa(w, r0)) { p = peso; break; }
          if (!p && sins.some(a => casa(w, a))) p = peso * 0.5;
        }
        if (p > melhor) melhor = p;
      }
      if (melhor) { achou++; soma += melhor; }
    }
    return { soma, achou };
  }
  const visivelNicho = l => !l.so || !l.so.length || st.nicho === "geral" || l.so.includes(st.nicho);
  function variacoesAtivas(l) {
    const v = l.v || {}, out = [];
    if (st.nicho !== "geral" && v[st.nicho]) out.push([st.nicho, v[st.nicho]]);
    if (st.regime !== "todos" && v[st.regime]) out.push([st.regime, v[st.regime]]);
    if (v.geral) out.push(["geral", v.geral]);
    return out;
  }
  function resultados() {
    let lista = LANC.filter(visivelNicho);
    if (st.aba === "fav") lista = lista.filter(l => st.fav.has(l.id));
    if (st.cat !== "todas") lista = lista.filter(l => l.c === st.cat);
    const toks = tokens(st.q);
    if (!toks.length) return { lista, aprox: false, agrupar: true };
    const sc = lista.map(l => {
      const r = pontua(l, toks);
      const bonus = st.nicho !== "geral" && ((l.so || []).includes(st.nicho) || (l.v && l.v[st.nicho])) ? 1 : 0;
      return { l, s: r.soma + bonus, a: r.achou };
    });
    let todos = sc.filter(x => x.a === toks.length), aprox = false;
    if (!todos.length) { todos = sc.filter(x => x.a >= Math.max(1, Math.ceil(toks.length / 2))); aprox = true; }
    todos.sort((a, b) => b.s - a.s);
    if (todos.length) { const corte = Math.min(todos[0].s, toks.length * 2); todos = todos.filter(x => x.s >= corte); }
    return { lista: todos.map(x => x.l), aprox, agrupar: false };
  }

  /* ====================== PARTIDAS ====================== */
  function separa(s) {
    const m = s.match(/^(D\/C|C\/D|D|C) (.*)$/) || [null, "D", s];
    const [conta, g] = m[2].split("|");
    return { tipo: m[1], conta, g };
  }
  function partida(s) {
    const { tipo, conta, g } = separa(s);
    const nota = g === "-";
    return `<div class="pt ${tipo[0]}${nota ? " nota" : ""}"><span class="dc">${tipo}</span><span class="cn">${esc(conta)}</span>${g && !nota ? `<span class="gr">${esc(GRUPOS[g] || g)}</span>` : ""}</div>`;
  }
  function blocoPartidas(obj, comSimular) {
    if (obj.e) return obj.e.map((e, i) => `<div class="etapa">${e.n || comSimular ? `<div class="en">${esc(e.n || "")}${comSimular ? ` <button class="cpcb" style="margin-left:auto;background:var(--verde-suave);color:var(--verde-esc)" data-simetapa="${i}">Simular ›</button>` : ""}</div>` : ""}<div class="lanc">${e.p.map(partida).join("")}</div></div>`).join("");
    if (obj.p) return `<div class="etapa"><div class="lanc">${obj.p.map(partida).join("")}</div></div>`;
    return "";
  }
  function textoPartidas(obj) {
    const linhas = p => p.map(s => { const r = separa(s); return `${r.tipo} - ${r.conta}`; }).join("\n");
    if (obj.e) return obj.e.map(e => (e.n ? e.n + "\n" : "") + linhas(e.p)).join("\n\n");
    return linhas(obj.p || []);
  }

  /* ====================== HERO ====================== */
  const HERO = {
    lanc:   ["Como lançar? <em>Pesquise.</em>", "Digite a operação e veja o débito e o crédito, com explicação e norma CPC. Escolha o nicho para ver as variações."],
    sim:    ["Monte o lançamento. <em>Entenda cada conta.</em>", "Coloque as contas a débito e a crédito: o simulador explica o que cada uma é, pra que serve e o que o lançamento faz no balanço e no lucro."],
    normas: ["Normas CPC <em>sem complicação.</em>", "Resumo de cada pronunciamento, com os pontos-chave e os lançamentos ligados a ele."],
    regras: ["Aprenda a <em>pensar contábil.</em>", "A lógica do débito e crédito em poucos minutos — e por que cada conta se comporta como se comporta."],
    fav:    ["Seus <em>favoritos.</em>", "Os lançamentos que você marcou com ★ ficam aqui para consulta rápida."]
  };
  const SETA = `<span class="seta"><i></i><i></i><svg viewBox="0 0 24 24" fill="#28BE52"><path d="M4 9h9V4l9 8-9 8v-5H4z"/></svg></span>`;
  const EXEMPLOS_BUSCA = {
    lanc: ["recebimento de cliente", "pagamento de fornecedor", "venda de lote", "folha de pagamento", "depreciação", "pró-labore", "distribuição de lucros", "provisão de férias"],
    normas: ["CPC 47 receita", "arrendamento", "estoques", "provisões", "imobilizado", "valor justo"]
  };
  let digita = { t: null, i: 0, c: 0, apagando: false };
  function maquinaEscrever() {
    clearTimeout(digita.t);
    const lista = EXEMPLOS_BUSCA[st.aba === "normas" ? "normas" : "lanc"];
    const inp = $("#q");
    const palavra = "Ex.: " + lista[digita.i % lista.length];
    if (!digita.apagando) {
      digita.c++;
      inp.placeholder = palavra.slice(0, digita.c);
      if (digita.c >= palavra.length) { digita.apagando = true; digita.t = setTimeout(maquinaEscrever, 1800); return; }
      digita.t = setTimeout(maquinaEscrever, 55);
    } else {
      digita.c -= 2;
      inp.placeholder = palavra.slice(0, Math.max(4, digita.c));
      if (digita.c <= 4) { digita.apagando = false; digita.i++; digita.c = 4; }
      digita.t = setTimeout(maquinaEscrever, 25);
    }
  }

  /* ====================== LANÇAMENTOS ====================== */
  const SETA_ABRIR = `<span class="abrir"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>`;
  function cardHTML(l, i) {
    const vars = variacoesAtivas(l);
    const outras = Object.keys(l.v || {}).filter(k => k !== "geral" && k !== st.nicho && k !== st.regime);
    const tag = (l.so && l.so.length) ? `<span class="tag nicho">${esc(l.so.map(nichoNome).join(" · "))}</span>` : `<span class="tag">${esc(catNome(l.c))}</span>`;
    return `<article class="card ent" style="--i:${Math.min(i, 12)}" data-id="${l.id}">
      <div class="topo"><h3>${st.fav.has(l.id) ? "★ " : ""}${esc(l.t)}</h3>${SETA_ABRIR}</div>
      <div class="tags">${tag}</div>
      ${blocoPartidas(l)}
      ${vars.map(([k, v]) => `<div class="var"><div class="vt">${k === "geral" ? "⚠ Atenção" : nichoInfo(k).ic ? nichoInfo(k).ic + " Para " + esc(nichoNome(k)) : "⚖️ " + esc(nichoNome(k))}</div>${v.x ? `<p>${esc(v.x)}</p>` : ""}${blocoPartidas(v)}</div>`).join("")}
      <div class="rodape">${(l.cpc || []).map(c => `<span class="cpcb">${esc(c)}</span>`).join("")}
      ${outras.length ? `<span class="mini">+ variações: ${esc(outras.map(nichoNome).join(", "))}</span>` : ""}</div>
    </article>`;
  }
  function telaLanc() {
    const r = resultados(), main = $("#main");
    if (!r.lista.length) {
      main.innerHTML = st.aba === "fav"
        ? `<div class="vazio ent"><span class="em">☆</span>Você ainda não tem favoritos.<br>Abra um lançamento e toque em <b>Favoritar</b>.</div>`
        : `<div class="vazio ent"><span class="em">🔎</span>Nada encontrado para “${esc(st.q)}”.<br>Tente outras palavras (ex.: “pagamento fornecedor”) ou troque o nicho para “Todos”.<br><br><button class="btn pri" data-aba="sim">Montar no simulador</button></div>`;
      return;
    }
    let info = st.q ? `<b>${r.lista.length}</b> resultado${r.lista.length > 1 ? "s" : ""}${r.aprox ? " aproximados" : ""} para “${esc(st.q)}”` : `<b>${r.lista.length}</b> lançamentos`;
    if (st.nicho !== "geral") info += ` · ${nichoInfo(st.nicho).ic} <b>${esc(nichoNome(st.nicho))}</b>`;
    if (st.regime !== "todos") info += ` · <b>${esc(nichoNome(st.regime))}</b>`;
    let html = `<div class="info"><span>${info}</span><span>Toque no card para ver tudo</span></div>`;
    const mc = norm(st.q).match(/cpc (\d{1,2})\b/);
    const norma = mc && CPCS.find(c => c.cod === "CPC " + mc[1].padStart(2, "0"));
    if (norma) html += `<button class="banner-cpc ent" data-cpc="${esc(norma.cod)}"><span class="bx">${esc(norma.cod.replace("CPC ", "CPC<br>"))}</span><span><b>${esc(norma.nome)}</b><br><span class="mini">${esc(norma.r)} Toque para abrir a norma →</span></span></button>`;
    let i = 0;
    if (r.agrupar && st.cat === "todas" && st.aba !== "fav") {
      const esp = st.nicho !== "geral" ? r.lista.filter(l => (l.so || []).includes(st.nicho)) : [];
      if (esp.length) html += `<div class="secao">${nichoInfo(st.nicho).ic} Específicos de ${esc(nichoNome(st.nicho))}</div><div class="grade">${esp.map(l => cardHTML(l, i++)).join("")}</div>`;
      CATS.forEach(c => {
        const itens = r.lista.filter(l => l.c === c.id && !esp.includes(l));
        if (itens.length) html += `<div class="secao">${esc(c.nome)}</div><div class="grade">${itens.map(l => cardHTML(l, i++)).join("")}</div>`;
      });
    } else html += `<div class="grade">${r.lista.map(l => cardHTML(l, i++)).join("")}</div>`;
    html += `<p class="aviso">Guia de consulta baseado nos Pronunciamentos do CPC e na legislação brasileira. Regras tributárias mudam: confira a norma vigente e o plano de contas da empresa antes de lançar.<br><b>KWIK · Contabilidade Inteligente</b></p>`;
    main.innerHTML = html;
  }

  /* ====================== NORMAS ====================== */
  function telaNormas() {
    const toks = tokens(st.q);
    let lista = CPCS.slice();
    if (toks.length) lista = lista.filter(c => { const h = norm([c.cod, c.nome, c.r, (c.p || []).join(" "), c.nbc, c.ifrs].join(" ")); return toks.every(t => h.split(" ").some(w => w.startsWith(raiz(t)))); });
    const imp = c => (st.nicho !== "geral" && (c.n || []).includes(st.nicho)) ? 1 : 0;
    const alvo = c => (c.cod === st.abrirCpc ? 10 : 0);
    lista.sort((a, b) => alvo(b) + imp(b) - alvo(a) - imp(a));
    const main = $("#main");
    if (!lista.length) { main.innerHTML = `<div class="vazio"><span class="em">📚</span>Nenhuma norma encontrada para “${esc(st.q)}”.</div>`; return; }
    main.innerHTML = `<div class="info"><span><b>${lista.length}</b> normas${st.nicho !== "geral" ? ` · em destaque as que mais pesam para <b>${esc(nichoNome(st.nicho))}</b>` : ""}</span></div>` +
      lista.map((c, i) => {
        const rel = LANC.filter(l => (l.cpc || []).includes(c.cod) && visivelNicho(l));
        return `<details class="norma ent${imp(c) ? " destaque" : ""}" style="--i:${Math.min(i, 12)}"${st.abrirCpc === c.cod ? " open" : ""}>
          <summary><span class="cod">${esc(c.cod)}</span><span class="nm">${esc(c.nome)}</span>${c.s === "revogado" ? '<span class="tag rev">Revogado</span>' : ""}${imp(c) ? '<span class="tag nicho">Seu nicho</span>' : ""}<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></summary>
          <div class="corpo">
            <p>${esc(c.r)}</p>
            <ul>${(c.p || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
            <div class="mini">Equivalente CFC: ${esc(c.nbc || "—")}${c.ifrs ? " · Internacional: " + esc(c.ifrs) : ""}</div>
            ${rel.length ? `<div class="bloco"><h4>Lançamentos ligados a esta norma</h4><div class="relac">${rel.map(l => `<button data-id="${l.id}">${esc(l.t)}</button>`).join("")}</div></div>` : ""}
            <p style="margin-top:12px"><a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.cod + " " + c.nome + " site:cpc.org.br")}">Abrir texto oficial (cpc.org.br) ↗</a></p>
          </div></details>`;
      }).join("");
    st.abrirCpc = null;
  }

  /* ====================== COMO PENSAR ====================== */
  function telaRegras() {
    $("#main").innerHTML = `<div class="regras">
      <div class="rbox ent" style="--i:0"><h3>⚖️ A regra de ouro</h3>
        <table class="nat"><tr><th>Grupo</th><th>Aumenta com</th><th>Diminui com</th></tr>
        <tr><td>Ativo (bens e direitos)</td><td class="up">Débito</td><td class="dn">Crédito</td></tr>
        <tr><td>Despesas e custos</td><td class="up">Débito</td><td class="dn">Crédito</td></tr>
        <tr><td>Passivo (obrigações)</td><td class="dn">Crédito</td><td class="up">Débito</td></tr>
        <tr><td>Patrimônio líquido</td><td class="dn">Crédito</td><td class="up">Débito</td></tr>
        <tr><td>Receitas</td><td class="dn">Crédito</td><td class="up">Débito</td></tr></table>
        <p class="mini" style="margin-top:8px">Contas redutoras (depreciação acumulada, PECLD, capital a integralizar) funcionam ao contrário do grupo onde estão.</p></div>
      <div class="rbox ent" style="--i:1"><h3>🧭 Qualquer lançamento em 4 perguntas</h3><ol>
        <li><b>O que aconteceu?</b> “O cliente pagou o boleto.”</li>
        <li><b>Quais contas mudaram?</b> Entrou dinheiro no <i>Banco</i>; diminuiu o direito de receber do <i>Cliente</i>.</li>
        <li><b>Aumentou ou diminuiu?</b> Banco (ativo) aumentou → débito. Cliente (ativo) diminuiu → crédito.</li>
        <li><b>Débitos = créditos?</b> Sempre. Se não fecha, falta uma conta (juros, desconto, imposto…).</li></ol>
        <div class="lanc"><div class="pt D"><span class="dc">D</span><span class="cn">Bancos conta movimento</span></div><div class="pt C"><span class="dc">C</span><span class="cn">Clientes</span></div></div>
        <div class="acoes"><button class="btn pri" data-ex="0">Testar no simulador →</button></div></div>
      <div class="rbox ent" style="--i:2"><h3>📅 Competência x caixa</h3><p>A contabilidade registra receitas e despesas no mês em que <b>acontecem</b> (venda entregue, serviço consumido), não quando o dinheiro entra ou sai. Por isso existem <i>Clientes</i>, <i>Fornecedores</i>, <i>Contas a pagar</i>, <i>Provisão de férias</i> e <i>Despesas antecipadas</i>.</p></div>
      <div class="rbox ent" style="--i:3"><h3>💰 Receita: quando reconhecer? (CPC 47)</h3><ol>
        <li>Existe contrato com o cliente?</li><li>Quais são as promessas (obrigações de desempenho)?</li><li>Qual o preço?</li><li>Como dividir o preço entre as promessas?</li><li>Reconheça quando (ou à medida que) cumprir cada promessa.</li></ol>
        <p class="mini">Entrega única → receita na entrega. Obra, serviço contínuo, lote/imóvel em construção → ao longo do tempo.</p></div>
      <div class="rbox ent" style="--i:4"><h3>🏛️ Qual norma minha empresa segue?</h3><ul>
        <li><b>CPCs completos</b>: companhias abertas e grandes empresas (ativo &gt; R$ 240 mi ou receita &gt; R$ 300 mi).</li>
        <li><b>CPC PME (NBC TG 1000)</b>: demais empresas sem obrigação pública de prestar contas.</li>
        <li><b>ITG 1000</b>: opção simplificada para ME e EPP.</li>
        <li><b>ITG 2002</b>: entidades sem fins lucrativos.</li></ul>
        <p class="mini">Regime tributário (Simples, Presumido, Real) muda os impostos, não a norma contábil.</p></div>
      <div class="rbox ent" style="--i:5"><h3>📖 Dicionário de contas</h3><p class="mini">Toque numa conta para ver o que é e pra que serve.</p><div class="glossario">${glossarioHTML()}</div></div>
    </div>`;
  }
  function glossarioHTML() {
    return CONTAS.map(c => `<button data-conta="${esc(c.n)}">${esc(c.n)}<span>${esc(GRUPOS[c.g] || c.g)}</span></button>`).join("");
  }

  /* ====================== PLANO DE CONTAS: correspondência ====================== */
  const STOPC = new Set("de do da dos das o a os e em com sobre para por no na ao conta contas".split(" "));
  const tk = s => norm(s).split(" ").filter(w => w.length >= 2 && !STOPC.has(w));
  const pref = (a, b) => { const r = Math.min(a.length, b.length, 6); return r >= 3 && a.slice(0, r) === b.slice(0, r); };
  CONTAS.forEach(c => { c._n = norm(c.n); c._nt = tk(c.n); c._st = tk(c.s); });
  const contaPorNome = n => CONTAS.find(c => c.n === n);
  function avaliaConta(c, q, qn, qt) {
    if (!qt.length) return 0;
    let hitN = 0, hitS = 0;
    qt.forEach(t => { if (c._nt.some(w => pref(w, t))) hitN++; else if (c._st.some(w => pref(w, t))) hitS++; });
    const cov = c._nt.filter(w => qt.some(t => pref(w, t))).length / (c._nt.length || 1);
    let s = (2 * hitN + hitS) / (2 * qt.length) + cov;
    if (c._n === qn) s += 2; else if (c._n.startsWith(qn) && qn.length >= 3) s += 0.6;
    return s;
  }
  function rankContas(txt) {
    const q = (txt || "").split("|")[0].replace(/\(.*?\)/g, " ");
    const qn = norm(txt), qt = tk(q);
    return CONTAS.map(c => ({ c, s: avaliaConta(c, q, qn, qt) })).filter(x => x.s > 0.35).sort((a, b) => b.s - a.s);
  }
  function melhorConta(txt) { const r = rankContas(txt); return r.length && r[0].s >= 1.3 ? r[0].c : null; }
  function adivinhaGrupo(txt) {
    const t = norm(txt);
    const R = [[/acumulad|perdas estimadas|pecld|pdd/, "RED"], [/a pagar|a recolher|provisao|emprestimo|financiamento|fornecedor|adiantamento de cliente|a distribuir/, "PC"],
      [/capital|reserva|lucros acumulados/, "PL"], [/receita|ganho|rendimento/, "REC"], [/custo|cmv|cpv/, "CUS"], [/despesa|perda|tarifa|juros|multa|salario|aluguel|combustivel|manutencao|frete|honorario|servico|material|viagem|seguro|telefone|internet|energia|agua|propaganda|marketing|comissao|alimentacao|limpeza/, "DES"],
      [/imobilizado|veiculo|maquina|movel|computador|edificac|terreno|intangivel/, "ANC"], [/a receber|a recuperar|a compensar|adiantamento|estoque|banco|caixa|aplicac|cliente/, "AC"]];
    for (const [re, g] of R) if (re.test(t)) return g;
    return null;
  }
  // mapeia cada lançamento do guia para contas do plano (para achar parecidos)
  let mapaLanc = null;
  function chavesLanc() {
    if (mapaLanc) return mapaLanc;
    mapaLanc = LANC.map(l => {
      const etapas = l.e ? l.e.map(e => e.p) : [l.p || []];
      return { l, etapas: etapas.map(ps => new Set(ps.map(p => { const r = separa(p); const c = melhorConta(r.conta); return c ? r.tipo[0] + "|" + c.n : null; }).filter(Boolean))) };
    });
    return mapaLanc;
  }

  /* ====================== SIMULADOR ====================== */
  const EXEMPLOS = [
    { n: "Recebimento de cliente", l: [["D", "Bancos conta movimento", 1000], ["C", "Clientes (duplicatas a receber)", 1000]] },
    { n: "Venda a prazo", l: [["D", "Clientes (duplicatas a receber)", 1000], ["C", "Receita bruta de vendas", 1000]] },
    { n: "Pagar fornecedor com juros", l: [["D", "Fornecedores", 500], ["D", "Juros e encargos pagos", 20], ["C", "Bancos conta movimento", 520]] },
    { n: "Compra de estoque a prazo", l: [["D", "Estoque de mercadorias", 820], ["D", "ICMS a recuperar", 180], ["C", "Fornecedores", 1000]] },
    { n: "Folha do mês", l: [["D", "Salários e ordenados", 3000], ["C", "Salários a pagar", 2750], ["C", "INSS a recolher", 250]] },
    { n: "Depreciação", l: [["D", "Despesa de depreciação", 1000], ["C", "Depreciação acumulada", 1000]] },
    { n: "Venda de lote parcelada", l: [["D", "Clientes (duplicatas a receber)", 24000], ["D", "Clientes a longo prazo", 176000], ["C", "Receita de venda de lotes/imóveis", 200000]] },
    { n: "Aporte de capital", l: [["D", "Bancos conta movimento", 50000], ["C", "Capital social", 50000]] }
  ];
  function carregaSim(linhas, aviso) {
    st.sim = linhas.map(([t, n, v, g]) => { const c = contaPorNome(n) || melhorConta(n); return novaLinha(t, { txt: c ? c.n : n, cid: c ? c.n : null, g: c ? null : (g || adivinhaGrupo(n)), v: v == null ? null : v }); });
    if (!st.sim.some(l => l.t === "D")) st.sim.push(novaLinha("D"));
    if (!st.sim.some(l => l.t === "C")) st.sim.push(novaLinha("C"));
    salvaSim();
    if (st.aba !== "sim") trocarAba("sim"); else telaSim();
    if (aviso) toast(aviso);
  }
  let tSalva;
  function salvaSim() { clearTimeout(tSalva); tSalva = setTimeout(() => ls.set("sim", st.sim.map(({ t, txt, cid, g, v }) => ({ t, txt, cid, g, v }))), 300); }
  const infoLinha = l => {
    if (l.cid) { const c = contaPorNome(l.cid); if (c) return { c, g: c.g, livre: false }; }
    if (!l.txt.trim()) return null;
    const g = l.g || adivinhaGrupo(l.txt);
    return { c: null, g, livre: true, estimado: !l.g && !!g };
  };

  function telaSim() {
    $("#main").innerHTML = `
      <div class="sim-intro ent"><span class="mini">Digite o nome da conta (ex.: <b>banco</b>, <b>clientes</b>, <b>fornecedores</b>) e escolha na lista. Ponha os valores e veja a explicação aparecer embaixo.</span>
        <button class="btn" id="simLimpar">↺ Limpar</button></div>
      <div class="exs ent" style="--i:1"><span class="mini" style="align-self:center;flex:0 0 auto">Exemplos:</span>${EXEMPLOS.map((e, i) => `<button data-ex="${i}">${esc(e.n)}</button>`).join("")}</div>
      <div class="lados">
        ${["D", "C"].map((t, i) => `<section class="lado ${t} ent" style="--i:${2 + i}">
          <div class="lado-cab"><span class="big">${t}</span><span><b>${t === "D" ? "Débito" : "Crédito"}</b><small>${t === "D" ? "Ativo e despesa aumentam aqui" : "Passivo, PL e receita aumentam aqui"}</small></span><span class="tot" id="tot${t}">R$ 0,00</span></div>
          <div class="linhas" id="lin${t}"></div>
          <button class="add" data-add="${t}">＋ Adicionar conta a ${t === "D" ? "débito" : "crédito"}</button>
        </section>`).join("")}
      </div>
      <div id="simRes"></div>`;
    renderLinhas("D"); renderLinhas("C"); renderRes(true);
  }
  function qualHTML(l) {
    const i = infoLinha(l);
    if (!i) return "";
    if (!i.livre) { const m = GM[i.g]; return `<span class="tag">${esc(GRUPOS[i.g])}</span><span>natureza ${m.nat === "D" ? "devedora" : m.nat === "C" ? "credora" : "—"}</span><button class="cpcb" style="background:var(--nevoa);color:var(--verde-esc)" data-conta="${esc(i.c.n)}">o que é?</button>`; }
    return `<span>Conta fora do guia${i.estimado ? " · grupo estimado" : ""}:</span><select data-grupo="${l.k}"><option value="">escolha o grupo</option>${Object.keys(GM).filter(g => g !== "ARE").map(g => `<option value="${g}"${i.g === g ? " selected" : ""}>${esc(GRUPOS[g])}</option>`).join("")}</select>`;
  }
  function linhaHTML(l) {
    return `<div class="linha-s" data-k="${l.k}">
      <div class="campo"><input class="conta-in" value="${esc(l.txt)}" placeholder="${l.t === "D" ? "Ex.: Bancos conta movimento" : "Ex.: Clientes"}" autocomplete="off" aria-label="Conta a ${l.t === "D" ? "débito" : "crédito"}"><div class="qual">${qualHTML(l)}</div></div>
      <input class="valor" inputmode="decimal" placeholder="0,00" value="${l.v == null ? "" : num(l.v)}" aria-label="Valor">
      <button class="rm" title="Remover" aria-label="Remover">✕</button>
    </div>`;
  }
  function renderLinhas(t) { const el = $("#lin" + t); if (el) el.innerHTML = st.sim.filter(l => l.t === t).map(linhaHTML).join(""); }
  const linhaDe = el => st.sim.find(l => l.k === +el.closest(".linha-s").dataset.k);

  let ultimoStatus = "", tRes;
  function renderResDepois() { clearTimeout(tRes); tRes = setTimeout(() => renderRes(), 160); }
  function anima(el, alvo) {
    if (!el) return;
    const de = +(el.dataset.v || 0), t0 = performance.now(), dur = 450;
    el.dataset.v = alvo;
    const passo = ts => { const p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = brl(de + (alvo - de) * e); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
  function renderRes(primeira) {
    const box = $("#simRes"); if (!box) return;
    const ls_ = st.sim.map(l => ({ l, i: infoLinha(l) }));
    const totD = st.sim.filter(l => l.t === "D").reduce((s, l) => s + (l.v || 0), 0);
    const totC = st.sim.filter(l => l.t === "C").reduce((s, l) => s + (l.v || 0), 0);
    anima($("#totD"), totD); anima($("#totC"), totC);
    const dif = Math.round((totD - totC) * 100) / 100;
    const ang = totD || totC ? Math.max(-16, Math.min(16, (dif / Math.max(totD, totC)) * 16)) : 0;
    let stc, stTxt;
    if (!totD && !totC) { stc = "zero"; stTxt = "Coloque os valores"; }
    else if (!dif) { stc = "ok"; stTxt = "✓ Fechou! Débitos = Créditos"; }
    else { stc = "no"; stTxt = `Falta ${brl(Math.abs(dif))} no ${dif > 0 ? "crédito" : "débito"}`; }
    const comConta = ls_.filter(x => x.i);
    let html = `<div class="balanco">
      <svg class="balanca" viewBox="0 0 120 86"><path d="M60 30v46M44 80h32" stroke="#28BE52" stroke-width="5" stroke-linecap="round"/>
        <g class="viga" style="transform:rotate(${-ang}deg)"><path d="M14 30h92" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M14 30l-10 22h20z M106 30l-10 22h20z" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>
          <path d="M2 52a12 6 0 0 0 24 0z" fill="#28BE52"/><path d="M94 52a12 6 0 0 0 24 0z" fill="#fff"/>
          <text x="14" y="49" font-size="11" font-weight="900" text-anchor="middle" fill="#0B0D13" font-family="Montserrat">D</text>
          <text x="106" y="49" font-size="11" font-weight="900" text-anchor="middle" fill="#0B0D13" font-family="Montserrat">C</text></g>
        <circle cx="60" cy="30" r="5" fill="#28BE52"/></svg>
      <div><div class="st ${stc}${stc === "ok" && ultimoStatus !== "ok" && !primeira ? " pulso" : ""}">${stTxt}</div>
        <div class="tots"><span>Débitos <b>${brl(totD)}</b></span><span>Créditos <b>${brl(totC)}</b></span><span>${comConta.length} conta${comConta.length === 1 ? "" : "s"}</span></div></div></div>`;
    ultimoStatus = stc;

    if (!comConta.length) {
      html += `<div class="painel ent"><h3><span class="n">?</span>Como usar</h3><ol class="passos">
        <li><span class="dc D">1</span><span>No lado <b>Débito</b>, digite a conta que <b>recebe</b> o valor (ex.: Bancos, quando entra dinheiro).</span></li>
        <li><span class="dc C">2</span><span>No lado <b>Crédito</b>, digite a conta de onde o valor <b>sai</b> ou que dá origem a ele (ex.: Clientes, quando o cliente paga).</span></li>
        <li><span class="dc D">3</span><span>Informe os valores. A balança mostra se fechou — e logo abaixo aparece a explicação de cada conta.</span></li></ol>
        <div class="acoes"><button class="btn pri" data-ex="0">Ver um exemplo pronto</button></div></div>`;
      box.innerHTML = html; return;
    }

    // efeitos
    const ef = { A: 0, P: 0, PL: 0, R: 0 }, flags = { aU: 0, aD: 0, pU: 0, pD: 0, plU: 0, plD: 0, rec: 0, des: 0, x: 0 };
    const passos = [], alertas = [];
    comConta.forEach(({ l, i }) => {
      const m = i.g ? GM[i.g] : null;
      const nome = i.c ? i.c.n : l.txt;
      const v = l.v || 0;
      if (!m) { passos.push(`<li><span class="dc ${l.t}">${l.t}</span><span><b>${esc(nome)}</b>${v ? " · " + brl(v) : ""} — escolha o grupo da conta para eu explicar.</span></li>`); alertas.push(`Não reconheci “${esc(l.txt)}”. Escolha o grupo dela ou selecione uma conta da lista.`); return; }
      const sinal = (m.lado === "A") ? (l.t === "D" ? 1 : -1) : (m.lado === "X" ? 0 : (l.t === "C" ? 1 : -1));
      if (m.lado === "A") { ef.A += sinal * v; sinal > 0 ? flags.aU++ : flags.aD++; }
      else if (m.lado === "P") { ef.P += sinal * v; sinal > 0 ? flags.pU++ : flags.pD++; }
      else if (m.lado === "PL") { ef.PL += sinal * v; sinal > 0 ? flags.plU++ : flags.plD++; }
      else if (m.lado === "R") { ef.R += sinal * v; sinal > 0 ? flags.rec++ : flags.des++; }
      else flags.x++;
      const sentido = m.nat === "-" ? "" : (l.t === m.nat ? "aumenta" : "diminui");
      const txt = (i.c && (l.t === "D" ? i.c.d : i.c.c)) || (l.t === "D" ? m.d : m.c);
      passos.push(`<li><span class="dc ${l.t}">${l.t}</span><span><b>${esc(nome)}</b>${v ? " · " + brl(v) : ""}${sentido ? ` <span class="tag ${sentido === "aumenta" ? "" : "cinza"}">${sentido === "aumenta" ? "▲" : "▼"} ${sentido}</span>` : ""}<br>${esc(txt.charAt(0).toUpperCase() + txt.slice(1))}.</span></li>`);
      if (m.lado === "R" && l.t !== m.nat) alertas.push(`${l.t === "D" ? "Débito" : "Crédito"} em <b>${esc(nome)}</b> (${esc(GRUPOS[i.g])}) vai contra a natureza da conta: normalmente só acontece em estorno, devolução ou encerramento.`);
    });
    const ids = comConta.filter(x => x.i.c).map(x => x.l.t + "|" + x.i.c.n);
    const nomesD = new Set(comConta.filter(x => x.l.t === "D" && x.i.c).map(x => x.i.c.n));
    comConta.filter(x => x.l.t === "C" && x.i.c && nomesD.has(x.i.c.n)).forEach(x => alertas.push(`A conta <b>${esc(x.i.c.n)}</b> está a débito e a crédito: os valores se anulam.`));
    const semValor = comConta.filter(x => !x.l.v);
    if (semValor.length && (totD || totC)) alertas.push(`Informe o valor de: ${semValor.map(x => "<b>" + esc(x.i.c ? x.i.c.n : x.l.txt) + "</b>").join(", ")}.`);
    if (stc === "no") alertas.unshift(`Débitos (${brl(totD)}) e créditos (${brl(totC)}) precisam ser iguais. ${dif > 0 ? "Falta crédito: pode ser um imposto a recolher, um desconto obtido ou uma receita." : "Falta débito: pode ser uma despesa (juros, tarifa), um desconto concedido ou um imposto a recuperar."}`);

    const soPat = !flags.rec && !flags.des;
    let manchete;
    if (flags.x && comConta.length === flags.x) manchete = "Lançamento de encerramento do exercício (zerando as contas de resultado).";
    else if (flags.rec && flags.aU) manchete = "Gerou receita: entrou um bem ou direito e o lucro aumentou.";
    else if (flags.rec && flags.pD) manchete = "Receita reconhecida baixando uma obrigação — por exemplo, a entrega de algo que o cliente já tinha pago.";
    else if (flags.des && flags.aD) manchete = "Gasto que consumiu um ativo: saiu recurso e o lucro diminuiu.";
    else if (flags.des && flags.pU) manchete = "Despesa reconhecida agora para pagar depois (regime de competência): o lucro diminui já, o pagamento vem depois.";
    else if (flags.des && flags.rec) manchete = "Ajuste entre contas de resultado.";
    else if (flags.aU && flags.aD && !flags.pU && !flags.pD && !flags.plU && !flags.plD) manchete = "Troca de um ativo por outro: a empresa não fica maior nem menor e o lucro não muda.";
    else if (flags.aU && flags.pU) manchete = "A empresa ganhou um bem ou direito e, em troca, assumiu uma dívida.";
    else if (flags.aD && flags.pD) manchete = "A empresa usou recursos (dinheiro, créditos) para quitar uma obrigação.";
    else if (flags.aU && flags.plU) manchete = "Os sócios colocaram recursos na empresa: aumentam o ativo e o patrimônio líquido.";
    else if (flags.plD && flags.pU) manchete = "Parte do patrimônio foi destinada aos sócios (vira uma obrigação de pagar).";
    else if (flags.pD && flags.pU) manchete = "Troca entre obrigações (ex.: reclassificação de longo para curto prazo).";
    else if (flags.plD && flags.plU) manchete = "Movimentação dentro do patrimônio líquido.";
    else manchete = "Movimentação entre contas do balanço.";
    if (soPat && !flags.x && !/lucro/.test(manchete)) manchete += " Não mexe no lucro.";

    // parecidos com o guia
    let parecidos = [];
    if (ids.length >= 2) {
      const us = new Set(ids);
      chavesLanc().forEach(({ l, etapas }) => etapas.forEach((set, ei) => {
        let inter = 0; us.forEach(x => { if (set.has(x)) inter++; });
        if (inter >= 2 && visivelNicho(l)) parecidos.push({ l, ei, s: inter / us.size + inter / Math.max(set.size, 1) });
      }));
      parecidos.sort((a, b) => b.s - a.s);
      const vistos = new Set(); parecidos = parecidos.filter(p => !vistos.has(p.l.id) && vistos.add(p.l.id)).slice(0, 3);
    }
    const efeito = (nome, v) => `<div class="efeito ${v > 0.004 ? "mais" : v < -0.004 ? "menos" : ""}"><small>${nome}</small><b>${v > 0.004 ? "▲ " : v < -0.004 ? "▼ " : ""}${brl(Math.abs(v))}</b></div>`;
    html += `<div class="painel ent"><h3><span class="n">1</span>O que esse lançamento diz</h3>
      <p class="manchete">${manchete}</p>
      <ul class="passos">${passos.join("")}</ul>
      <div class="efeitos">${efeito("Ativo", ef.A)}${efeito("Passivo", ef.P)}${efeito("Patrimônio líquido", ef.PL)}${efeito("Lucro do período", ef.R)}</div>
      <div class="equacao">Ativo = Passivo + Patrimônio líquido + Lucro &nbsp;→&nbsp; ${brl(ef.A)} = ${brl(ef.P)} + ${brl(ef.PL)} + ${brl(ef.R)}</div>
      ${alertas.map(a => `<div class="alerta">⚠️<span>${a}</span></div>`).join("")}
      ${parecidos.length ? `<div class="bloco"><h4>Parecido com estes lançamentos do guia</h4><div class="parecido">${parecidos.map(p => `<button data-id="${p.l.id}">${esc(p.l.t)} ›</button>`).join("")}</div></div>` : ""}
    </div>`;

    // razonetes
    const porConta = new Map();
    comConta.forEach(({ l, i }) => { const n = i.c ? i.c.n : l.txt; const r = porConta.get(n) || { n, D: 0, C: 0, g: i.g }; r[l.t] += l.v || 0; porConta.set(n, r); });
    html += `<div class="painel ent"><h3><span class="n">2</span>Razonetes (contas em T)</h3><p class="mini" style="margin:-4px 0 12px">Cada conta tem dois lados: à esquerda o débito, à direita o crédito.</p><div class="razonetes">${[...porConta.values()].map((r, i) => {
      const m = GM[r.g]; const saldo = r.D - r.C;
      const lado = saldo > 0 ? "devedor" : saldo < 0 ? "credor" : "zerado";
      return `<div class="raz" style="--i:${i}"><div class="rn">${esc(r.n)}</div><div class="rt"><div><small>DÉBITO</small>${r.D ? brl(r.D) : ""}</div><div><small>CRÉDITO</small>${r.C ? brl(r.C) : ""}</div></div><div class="rs">Movimento ${lado}${saldo ? " de " + brl(Math.abs(saldo)) : ""}${m && m.nat !== "-" ? " · natureza " + (m.nat === "D" ? "devedora" : "credora") : ""}</div></div>`;
    }).join("")}</div></div>`;

    // explicação de cada conta
    html += `<div class="painel ent"><h3><span class="n">3</span>Entenda cada conta</h3><div class="explica">${comConta.map(({ l, i }, idx) => contaCardHTML(l, i, idx)).join("")}</div></div>`;
    box.innerHTML = html;
  }
  function contaCardHTML(l, i, idx) {
    const c = i.c, m = i.g ? GM[i.g] : null, nome = c ? c.n : l.txt;
    const o = c ? c.o : m ? `Conta que não está no dicionário do guia. Pelo grupo escolhido, ela é ${GRUPOS[i.g].toLowerCase()} (${m.classe.toLowerCase()}).` : "Conta não reconhecida.";
    const p = c ? c.p : m ? ({ A: "Representar um bem ou direito da empresa.", P: "Representar uma obrigação da empresa com terceiros.", PL: "Representar o patrimônio dos sócios.", R: "Medir o resultado (lucro ou prejuízo) do período.", X: "Encerramento do exercício." })[m.lado] : "Escolha o grupo para ver a explicação.";
    const neste = m ? ((c && (l.t === "D" ? c.d : c.c)) || (l.t === "D" ? m.d : m.c)) : "";
    return `<div class="conta-card ${l.t}" style="--i:${idx}">
      <div class="cc-top"><span class="dc">${l.t}</span><div><h4>${esc(nome)}</h4>${m ? `<div class="natu"><span class="tag">${esc(GRUPOS[i.g])}</span>${m.nat !== "-" ? `<span class="tag cinza">aumenta com ${m.nat === "D" ? "débito" : "crédito"}</span>` : ""}</div>` : ""}</div></div>
      <div class="q"><small>O que é</small><p>${esc(o)}</p></div>
      <div class="q"><small>Pra que serve</small><p>${esc(p)}</p></div>
      ${neste ? `<div class="neste"><b>Neste lançamento (${l.t === "D" ? "débito" : "crédito"}${l.v ? " de " + brl(l.v) : ""}):</b> ${esc(neste)}.</div>` : ""}
    </div>`;
  }

  // autocomplete
  let sugAtual = null;
  function mostraSug(inp) {
    fechaSug();
    const l = linhaDe(inp);
    const txt = inp.value.trim();
    let itens = txt ? rankContas(txt).slice(0, 8).map(x => x.c) : CONTAS.filter(c => (l.t === "D" ? ["Bancos conta movimento", "Caixa", "Clientes (duplicatas a receber)", "Estoque de mercadorias", "Fornecedores", "Despesa com aluguel", "Salários e ordenados", "Despesa de depreciação"] : ["Bancos conta movimento", "Clientes (duplicatas a receber)", "Fornecedores", "Receita bruta de vendas", "Receita de serviços", "Salários a pagar", "Capital social", "Depreciação acumulada"]).includes(c.n));
    if (!itens.length) return;
    const div = document.createElement("div");
    div.className = "sug";
    div.innerHTML = (txt ? "" : `<div class="mini" style="padding:6px 10px">Mais usadas a ${l.t === "D" ? "débito" : "crédito"}:</div>`) + itens.map((c, i) => `<button type="button" data-pick="${esc(c.n)}"${i === 0 && txt ? ' class="at"' : ""}><b>${esc(c.n)}</b><span><span class="gtag">${esc(GRUPOS[c.g])}</span>${esc(c.o)}</span></button>`).join("");
    inp.parentNode.appendChild(div);
    sugAtual = { div, inp };
  }
  function fechaSug() { if (sugAtual) { sugAtual.div.remove(); sugAtual = null; } }
  function escolheConta(inp, nome) {
    const l = linhaDe(inp), c = contaPorNome(nome);
    l.txt = c.n; l.cid = c.n; l.g = null;
    inp.value = c.n;
    inp.closest(".campo").querySelector(".qual").innerHTML = qualHTML(l);
    fechaSug(); salvaSim(); renderRes();
    const v = inp.closest(".linha-s").querySelector(".valor");
    if (!v.value) v.focus();
  }

  /* ====================== DETALHE / FOLHAS ====================== */
  function abreFolha(html, hash) {
    $("#folha").innerHTML = html;
    $("#veu").classList.add("on");
    document.body.style.overflow = "hidden";
    if (hash !== false) history.pushState({ folha: 1 }, "", hash || "#folha");
    $("#folha").scrollTop = 0;
  }
  function fechaFolha(semVoltar) {
    if (!$("#veu").classList.contains("on")) return;
    $("#veu").classList.remove("on");
    document.body.style.overflow = "";
    if (semVoltar && (location.hash.startsWith("#l/") || location.hash === "#folha")) history.replaceState(null, "", location.pathname + location.search + (st.aba === "lanc" ? "" : "#" + st.aba));
  }
  const cabFolha = (tags, titulo) => `<div class="f-cab"><div>${tags}<h2>${esc(titulo)}</h2></div><button class="fechar" data-fechar aria-label="Fechar">✕</button></div>`;

  function abrirDetalhe(id, semHash) {
    const l = LANC.find(x => x.id === id);
    if (!l) return;
    const ativos = new Set([st.nicho, st.regime]);
    const vars = Object.entries(l.v || {});
    const fav = st.fav.has(l.id);
    abreFolha(cabFolha(`<span class="tag">${esc(catNome(l.c))}</span>${(l.so || []).length ? ` <span class="tag nicho">${esc(l.so.map(nichoNome).join(" · "))}</span>` : ""}`, l.t) + `<div class="f-corpo">
      <div class="bloco"><h4>Lançamento</h4>${blocoPartidas(l, !!l.e)}</div>
      ${l.ex ? `<div class="bloco"><h4>Exemplo</h4><div class="exemplo">${esc(l.ex)}</div></div>` : ""}
      <div class="bloco"><h4>Por que é assim</h4><p>${esc(l.x)}</p></div>
      ${vars.length ? `<div class="bloco"><h4>Variações por nicho / regime</h4>${vars.map(([k, v]) => `<div class="varl${ativos.has(k) ? " sel" : ""}"><b>${k === "geral" ? "⚠ Observação geral" : (nichoInfo(k).ic || "⚖️") + " " + esc(nichoNome(k))}</b>${v.x ? `<p>${esc(v.x)}</p>` : ""}${blocoPartidas(v)}</div>`).join("")}</div>` : ""}
      ${(l.cpc || []).length ? `<div class="bloco"><h4>Normas</h4><div class="rodape">${l.cpc.map(c => `<button class="cpcb" data-cpc="${esc(c)}">${esc(c)} ↗</button>`).join("")}</div></div>` : ""}
      <div class="acoes">
        <button class="btn pri" data-simetapa="0">⚖️ Simular este lançamento</button>
        <button class="btn esc" id="copiar">Copiar</button>
        <button class="btn" id="favoritar">${fav ? "★ Favorito" : "☆ Favoritar"}</button>
        <button class="btn" id="compartilhar">Compartilhar</button>
      </div></div>`, semHash ? false : "#l/" + id);
    $("#folha").dataset.lanc = id;
    $("#copiar").onclick = () => {
      let txt = l.t + "\n\n" + textoPartidas(l);
      variacoesAtivas(l).forEach(([k, v]) => { if (v.p || v.e) txt += `\n\n[${k === "geral" ? "Obs." : nichoNome(k)}]\n` + textoPartidas(v); });
      copiar(txt);
    };
    $("#favoritar").onclick = e => {
      if (st.fav.has(l.id)) st.fav.delete(l.id); else st.fav.add(l.id);
      ls.set("fav", [...st.fav]);
      e.target.textContent = st.fav.has(l.id) ? "★ Favorito" : "☆ Favoritar";
      toast(st.fav.has(l.id) ? "Adicionado aos favoritos" : "Removido dos favoritos");
      if (st.aba !== "sim") render();
    };
    $("#compartilhar").onclick = () => {
      const url = location.href.split("#")[0] + "#l/" + l.id;
      if (navigator.share) navigator.share({ title: l.t, url }).catch(() => {}); else copiar(url, "Link copiado");
    };
  }
  function simularLanc(id, ei) {
    const l = LANC.find(x => x.id === id); if (!l) return;
    const ps = l.e ? (l.e[ei] || l.e[0]).p : l.p;
    const linhas = ps.map(s => { const r = separa(s); return [r.tipo[0], r.conta.replace(/\s*\(.*?\)\s*/g, " ").trim(), null, r.g && r.g !== "-" ? r.g : null]; });
    const d = linhas.filter(x => x[0] === "D"), c = linhas.filter(x => x[0] === "C");
    if (d.length === 1 && c.length === 1) { d[0][2] = 1000; c[0][2] = 1000; }
    fechaFolha(true);
    carregaSim(linhas, d.length === 1 && c.length === 1 ? "Lançamento carregado com R$ 1.000 de exemplo" : "Lançamento carregado: preencha os valores");
  }
  function abrirConta(nome) {
    const c = contaPorNome(nome); if (!c) return;
    const m = GM[c.g];
    abreFolha(cabFolha(`<span class="tag">${esc(GRUPOS[c.g])}</span> <span class="tag nicho">natureza ${m.nat === "D" ? "devedora" : m.nat === "C" ? "credora" : "—"}</span>`, c.n) + `<div class="f-corpo">
      <div class="bloco"><h4>O que é</h4><p>${esc(c.o)}</p></div>
      <div class="bloco"><h4>Pra que serve</h4><p>${esc(c.p)}</p></div>
      <div class="bloco"><h4>Quando debitar / creditar</h4>
        <div class="lanc"><div class="pt D"><span class="dc">D</span><span class="cn">${esc((c.d || m.d).replace(/^./, x => x.toUpperCase()))}</span><span class="gr">${m.nat === "D" ? "aumenta" : "diminui"}</span></div>
        <div class="pt C" style="margin-left:0"><span class="dc">C</span><span class="cn">${esc((c.c || m.c).replace(/^./, x => x.toUpperCase()))}</span><span class="gr">${m.nat === "C" ? "aumenta" : "diminui"}</span></div></div></div>
      <div class="acoes"><button class="btn pri" data-addconta="D" data-nome="${esc(c.n)}">＋ Usar a débito</button><button class="btn esc" data-addconta="C" data-nome="${esc(c.n)}">＋ Usar a crédito</button></div></div>`);
  }
  function addContaSim(t, nome) {
    const vazia = st.sim.find(l => l.t === t && !l.txt.trim());
    const c = contaPorNome(nome);
    if (vazia) Object.assign(vazia, { txt: c.n, cid: c.n, g: null });
    else st.sim.push(novaLinha(t, { txt: c.n, cid: c.n }));
    salvaSim(); fechaFolha(true);
    if (st.aba !== "sim") trocarAba("sim"); else telaSim();
    toast(`${c.n} adicionada a ${t === "D" ? "débito" : "crédito"}`);
  }
  function abrirNichos() {
    abreFolha(cabFolha(`<span class="tag">Personalizar</span>`, "Nicho e regime da empresa") + `<div class="f-corpo">
      <div class="bloco"><h4>Nicho</h4><div class="grid-n">${NICHOS.map(n => `<button class="tile${st.nicho === n.id ? " on" : ""}" data-n="${n.id}"><span class="ic">${n.ic}</span>${esc(n.nome)}</button>`).join("")}</div></div>
      <div class="bloco"><h4>Regime tributário</h4><div class="seg">${REGIMES.map(r => `<button class="${st.regime === r.id ? "on" : ""}" data-r="${r.id}">${esc(r.nome)}</button>`).join("")}</div></div>
      <div class="acoes"><button class="btn pri" data-fechar>Ver lançamentos ›</button></div></div>`);
  }
  function irNorma(cod) { st.abrirCpc = cod; st.q = ""; $("#q").value = ""; fechaFolha(true); trocarAba("normas"); }

  function copiar(txt, msg) {
    const ok = () => toast(msg || "Copiado!");
    const fb = () => { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); ok(); } catch (e) {} t.remove(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, fb); else fb();
  }
  let tId;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tId); tId = setTimeout(() => t.classList.remove("on"), 1900); }

  /* ====================== CONTROLES ====================== */
  function cabecalho() {
    const [h, p] = HERO[st.aba] || HERO.lanc;
    $("#heroTxt").innerHTML = `<h1>${h}${st.aba === "lanc" ? SETA : ""}</h1><p>${p}</p>`;
    $("#zonaBusca").hidden = st.aba === "sim" || st.aba === "regras";
    $("#ctx").hidden = st.aba === "sim" || st.aba === "regras";
    $("#barraCats").hidden = !(st.aba === "lanc" || st.aba === "fav");
    const n = nichoInfo(st.nicho);
    $("#icNicho").textContent = n.ic; $("#vlNicho").textContent = st.nicho === "geral" ? "Todos os nichos" : n.nome;
    $("#vlRegime").textContent = st.regime === "todos" ? "Qualquer regime" : nichoNome(st.regime);
    $("#cats").innerHTML = [{ id: "todas", nome: "Todos os temas" }].concat(CATS).map(c => `<button class="chip${st.cat === c.id ? " on" : ""}" data-c="${c.id}">${esc(c.nome)}</button>`).join("");
    const sug = st.aba === "normas" ? EXEMPLOS_BUSCA.normas
      : (({ loteamento: ["venda de lote", "distrato", "infraestrutura"], incorporacao: ["POC", "RET", "permuta"], construcao: ["medição de obra"], agro: ["ativo biológico", "Funrural"], saude: ["glosa", "repasse médico"], tecnologia: ["assinatura anual", "software"], alimentacao: ["gorjeta", "delivery"], transporte: ["frete", "combustível"], imobiliaria: ["receita de aluguel", "propriedade para investimento"], terceiro: ["doação recebida"], servicos: ["retenção", "RPA"], comercio: ["cartão", "compra de mercadoria"], industria: ["produção", "matéria-prima"] })[st.nicho] || []).concat(["recebimento de cliente", "venda", "folha", "pró-labore", "depreciação", "aluguel"]).slice(0, 8);
    $("#sugest").innerHTML = sug.map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join("");
    $("#limpar").style.display = st.q ? "block" : "none";
  }
  function trocarAba(a, semHash) {
    st.aba = a;
    $$("[data-aba]").forEach(b => b.classList.toggle("on", b.dataset.aba === a));
    if (!semHash) history.replaceState(null, "", a === "lanc" ? location.pathname + location.search : "#" + a);
    digita.c = 0; digita.apagando = false;
    render();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  function render() {
    cabecalho();
    if (st.aba === "normas") telaNormas();
    else if (st.aba === "regras") telaRegras();
    else if (st.aba === "sim") telaSim();
    else telaLanc();
    if (st.aba === "lanc" || st.aba === "normas") maquinaEscrever(); else clearTimeout(digita.t);
  }

  let deb;
  $("#q").addEventListener("input", e => { clearTimeout(deb); deb = setTimeout(() => { st.q = e.target.value; if (st.aba === "fav") st.aba = "lanc"; render(); }, 120); });
  $("#q").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
  $("#limpar").onclick = () => { $("#q").value = ""; st.q = ""; render(); $("#q").focus(); };
  $("#btNicho").onclick = $("#btRegime").onclick = abrirNichos;
  $("#home").onclick = e => { e.preventDefault(); st.q = ""; $("#q").value = ""; st.cat = "todas"; trocarAba("lanc"); };

  document.addEventListener("click", e => {
    const b = e.target.closest("button, .card, [data-conta]");
    if (!b) { if (sugAtual && !e.target.closest(".campo")) fechaSug(); return; }
    const d = b.dataset;
    if ("fechar" in d) return history.back();
    if (d.aba) { fechaFolha(true); return trocarAba(d.aba); }
    if (d.n) { st.nicho = d.n; ls.set("nicho", st.nicho); $$(".tile").forEach(t => t.classList.toggle("on", t.dataset.n === d.n)); return render(); }
    if (d.r) { st.regime = d.r; ls.set("regime", st.regime); $$(".seg button").forEach(t => t.classList.toggle("on", t.dataset.r === d.r)); return render(); }
    if (d.c) { st.cat = d.c; return render(); }
    if (d.s) { $("#q").value = d.s; st.q = d.s; if (st.aba !== "normas") st.aba = "lanc"; return trocarAba(st.aba); }
    if (d.cpc) return irNorma(d.cpc);
    if (d.simetapa != null) return simularLanc($("#folha").dataset.lanc, +d.simetapa);
    if (d.ex != null) { const ex = EXEMPLOS[+d.ex]; return carregaSim(ex.l, "Exemplo: " + ex.n); }
    if (d.addconta) return addContaSim(d.addconta, d.nome);
    if (d.conta) return abrirConta(d.conta);
    if (d.add) { const nl = novaLinha(d.add); st.sim.push(nl); renderLinhas(d.add); salvaSim(); const inp = $(`.linha-s[data-k="${nl.k}"] .conta-in`); if (inp) inp.focus(); return; }
    if (b.classList.contains("rm")) {
      const l = linhaDe(b); st.sim = st.sim.filter(x => x !== l);
      if (!st.sim.some(x => x.t === l.t)) st.sim.push(novaLinha(l.t));
      renderLinhas(l.t); salvaSim(); return renderRes();
    }
    if (b.id === "simLimpar") { st.sim = [novaLinha("D"), novaLinha("C")]; salvaSim(); return telaSim(); }
    if (d.id) { fechaFolha(true); return abrirDetalhe(d.id); }
  });
  // simulador: digitação
  document.addEventListener("mousedown", e => { const p = e.target.closest("[data-pick]"); if (p) { e.preventDefault(); escolheConta(sugAtual.inp, p.dataset.pick); } });
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.classList.contains("conta-in")) {
      const l = linhaDe(t); l.txt = t.value; l.cid = null; l.g = null;
      const exata = CONTAS.find(c => c._n === norm(t.value)); if (exata) l.cid = exata.n;
      t.closest(".campo").querySelector(".qual").innerHTML = qualHTML(l);
      mostraSug(t); salvaSim(); renderResDepois();
    } else if (t.classList.contains("valor")) {
      const l = linhaDe(t); l.v = lerValor(t.value); salvaSim(); renderResDepois();
    }
  });
  document.addEventListener("focusin", e => { if (e.target.classList.contains("conta-in")) mostraSug(e.target); });
  document.addEventListener("focusout", e => {
    const t = e.target;
    if (t.classList.contains("conta-in")) {
      setTimeout(() => { if (sugAtual && sugAtual.inp === t) fechaSug(); }, 150);
      const l = linhaDe(t);
      if (l && l.txt.trim() && !l.cid) { const c = melhorConta(l.txt); if (c) { l.cid = c.n; l.txt = c.n; t.value = c.n; } t.closest(".campo").querySelector(".qual").innerHTML = qualHTML(l); salvaSim(); renderRes(); }
    } else if (t.classList.contains("valor")) { const l = linhaDe(t); if (l && l.v != null) t.value = num(l.v); }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.grupo) { const l = st.sim.find(x => x.k === +e.target.dataset.grupo); l.g = e.target.value || null; salvaSim(); renderRes(); }
  });
  document.addEventListener("keydown", e => {
    if (sugAtual && e.target === sugAtual.inp) {
      const bts = $$("[data-pick]", sugAtual.div); let i = bts.findIndex(b => b.classList.contains("at"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); i = e.key === "ArrowDown" ? Math.min(bts.length - 1, i + 1) : Math.max(0, i - 1); bts.forEach((b, j) => b.classList.toggle("at", j === i)); bts[i] && bts[i].scrollIntoView({ block: "nearest" }); }
      else if (e.key === "Enter" && i >= 0) { e.preventDefault(); escolheConta(sugAtual.inp, bts[i].dataset.pick); }
      else if (e.key === "Escape") fechaSug();
      return;
    }
    if (e.key === "Escape" && $("#veu").classList.contains("on")) history.back();
  });
  $("#veu").addEventListener("click", e => { if (e.target.id === "veu") history.back(); });

  function rota() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("l/")) { if (!["lanc", "fav"].includes(st.aba)) trocarAba("lanc", true); abrirDetalhe(h.slice(2), true); return; }
    if (h === "folha") return;
    fechaFolha();
    if (["normas", "regras", "fav", "sim"].includes(h)) { if (st.aba !== h) trocarAba(h, true); }
    else if (!h && st.aba !== "lanc") trocarAba("lanc", true);
  }
  window.addEventListener("popstate", rota);

  trocarAba("lanc", true);
  rota();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
