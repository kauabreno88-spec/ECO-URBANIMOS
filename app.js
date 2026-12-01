/* Guia Contábil CPC — aplicação (sem dependências) */
(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const LANC = window.LANC, CPCS = window.CPCS, NICHOS = window.NICHOS, REGIMES = window.REGIMES,
        GRUPOS = window.GRUPOS, CATS = window.CATEGORIAS;
  const nichoNome = id => (NICHOS.find(n => n.id === id) || REGIMES.find(r => r.id === id) || { nome: id }).nome;
  const catNome = id => (CATS.find(c => c.id === id) || { nome: id }).nome;

  const ls = {
    get(k, d) { try { const v = localStorage.getItem("guiacpc:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("guiacpc:" + k, JSON.stringify(v)); } catch (e) {} }
  };

  const st = {
    aba: "lanc", q: "", cat: "todas",
    nicho: ls.get("nicho", "geral"), regime: ls.get("regime", "todos"),
    fav: new Set(ls.get("fav", []))
  };

  /* ---------- busca ---------- */
  const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9%]+/g, " ").trim();
  const STOP = new Set("de do da dos das o a os as e em no na nos nas um uma uns umas com para pra por como que qual quais ao aos se ou meu minha lancamento lancamentos lancar fazer faco contabilizar contabilizacao contabil registro registrar sobre quando onde e".split(" "));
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
  SINON.forEach(g => g.forEach(w => { w.split(" ").forEach(p => { (synMap[raiz(p)] = synMap[raiz(p)] || new Set()); g.forEach(x => x.split(" ").forEach(y => synMap[raiz(p)].add(raiz(y)))); }); }));

  const contasTxt = l => (l.e ? l.e.flatMap(e => e.p) : l.p || []).join(" ");
  LANC.forEach(l => {
    const varTxt = Object.values(l.v || {}).map(v => (v.x || "") + " " + (v.p || []).join(" ") + " " + (v.e || []).flatMap(e => e.p).join(" ")).join(" ");
    l._f = [
      [5, norm(l.t).split(" ")],
      [3, norm(l.k + " " + (l.cpc || []).join(" ") + " " + (l.so || []).map(nichoNome).join(" ")).split(" ")],
      [2, norm(contasTxt(l) + " " + catNome(l.c)).split(" ")],
      [1, norm(l.x + " " + (l.ex || "") + " " + varTxt).split(" ")]
    ];
  });

  function tokens(q) {
    return norm(q).split(" ").filter(w => w && !STOP.has(w));
  }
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
          if (casa(w, r0)) { p = peso; break; }                      // palavra digitada
          if (!p && sins.some(a => casa(w, a))) p = peso * 0.5;      // sinônimo vale metade
        }
        if (p > melhor) melhor = p;
      }
      if (melhor) { achou++; soma += melhor; }
    }
    return { soma, achou };
  }

  /* ---------- filtros ---------- */
  function visivelNicho(l) {
    if (!l.so || !l.so.length) return true;
    return st.nicho === "geral" || l.so.includes(st.nicho);
  }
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
    if (!toks.length) {
      // sem busca: lançamentos do nicho primeiro, depois a ordem natural
      const peso = l => (st.nicho !== "geral" && ((l.so || []).includes(st.nicho)) ? 2 : (l.v && l.v[st.nicho] ? 1 : 0));
      return { lista: lista.slice().sort((a, b) => peso(b) - peso(a)), aprox: false, agrupar: true };
    }
    const sc = lista.map(l => {
      const r = pontua(l, toks);
      let bonus = 0;
      if (st.nicho !== "geral" && ((l.so || []).includes(st.nicho) || (l.v && l.v[st.nicho]))) bonus = 1;
      return { l, s: r.soma + bonus, a: r.achou };
    });
    let todos = sc.filter(x => x.a === toks.length);
    let aprox = false;
    if (!todos.length) { todos = sc.filter(x => x.a >= Math.max(1, Math.ceil(toks.length / 2))); aprox = true; }
    todos.sort((a, b) => b.s - a.s);
    // se há resultados fortes (título/palavras-chave), esconde os que só citam o termo na explicação
    if (todos.length) { const corte = Math.min(todos[0].s, toks.length * 2); todos = todos.filter(x => x.s >= corte); }
    return { lista: todos.map(x => x.l), aprox, agrupar: false };
  }

  /* ---------- render de partidas ---------- */
  const esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function separa(s) {
    const m = s.match(/^(D\/C|C\/D|D|C) (.*)$/) || [null, "D", s];
    const [conta, g] = m[2].split("|");
    return { tipo: m[1], conta, g };
  }
  function partida(s) {
    const { tipo, conta, g } = separa(s);
    const nota = g === "-";
    const grupo = g && !nota ? `<span class="gr" title="${esc(GRUPOS[g] || g)}">${esc(GRUPOS[g] || g)}</span>` : "";
    return `<div class="pt ${tipo[0]}${nota ? " nota" : ""}"><span class="dc">${tipo}</span><span class="cn">${esc(conta)}</span>${grupo}</div>`;
  }
  function blocoPartidas(obj) {
    if (obj.e) return obj.e.map(e => `<div class="etapa">${e.n ? `<div class="en">${esc(e.n)}</div>` : ""}<div class="lanc">${e.p.map(partida).join("")}</div></div>`).join("");
    if (obj.p) return `<div class="etapa"><div class="lanc">${obj.p.map(partida).join("")}</div></div>`;
    return "";
  }
  function textoPartidas(obj) {
    const linhas = p => p.map(s => { const r = separa(s); return `${r.tipo} - ${r.conta}`; }).join("\n");
    if (obj.e) return obj.e.map(e => (e.n ? e.n + "\n" : "") + linhas(e.p)).join("\n\n");
    return linhas(obj.p || []);
  }

  /* ---------- telas ---------- */
  function cardHTML(l) {
    const vars = variacoesAtivas(l);
    const outras = Object.keys(l.v || {}).filter(k => k !== "geral" && k !== st.nicho && k !== st.regime);
    const nichoTag = (l.so && l.so.length) ? `<span class="tag nicho">${esc(l.so.map(nichoNome).join(" · "))}</span>` : `<span class="tag">${esc(catNome(l.c))}</span>`;
    return `<article class="card" data-id="${l.id}">
      <div class="topo"><h3>${esc(l.t)}</h3>${st.fav.has(l.id) ? "<span title='Favorito'>★</span>" : ""}</div>
      ${nichoTag}
      ${blocoPartidas(l)}
      ${vars.map(([k, v]) => `<div class="var"><div class="vt">${k === "geral" ? "Atenção" : "Para " + esc(nichoNome(k))}</div>${v.x ? `<p>${esc(v.x)}</p>` : ""}${blocoPartidas(v)}</div>`).join("")}
      <div class="rodape">${(l.cpc || []).map(c => `<span class="cpcb">${esc(c)}</span>`).join("")}
      ${outras.length ? `<span class="mini">Variações: ${esc(outras.map(nichoNome).join(", "))}</span>` : ""}</div>
    </article>`;
  }

  function telaLanc() {
    const r = resultados();
    const main = $("#main");
    if (!r.lista.length) {
      main.innerHTML = st.aba === "fav"
        ? `<div class="vazio">Você ainda não tem favoritos.<br>Abra um lançamento e toque em ☆ Favoritar.</div>`
        : `<div class="vazio">Nada encontrado para “${esc(st.q)}”.<br>Tente outras palavras (ex.: “pagamento fornecedor”, “provisão férias”) ou troque o nicho para “Todos”.</div>`;
      return;
    }
    let info = st.q ? `${r.lista.length} resultado${r.lista.length > 1 ? "s" : ""}${r.aprox ? " aproximados" : ""} para “${esc(st.q)}”` : `${r.lista.length} lançamentos`;
    if (st.nicho !== "geral") info += ` · nicho: <b>${esc(nichoNome(st.nicho))}</b>`;
    if (st.regime !== "todos") info += ` · <b>${esc(nichoNome(st.regime))}</b>`;
    let html = `<div class="info"><span>${info}</span><span>Toque no card para ver detalhes</span></div>`;
    const mc = norm(st.q).match(/cpc (\d{1,2})\b/);
    const norma = mc && CPCS.find(c => c.cod === "CPC " + mc[1].padStart(2, "0"));
    if (norma) html += `<button class="card" data-cpc="${esc(norma.cod)}" style="width:100%;text-align:left;margin-bottom:12px;border-color:var(--lima)"><b>${esc(norma.cod)} – ${esc(norma.nome)}</b><br><span class="mini">${esc(norma.r)} Toque para ver a norma →</span></button>`;
    if (r.agrupar && !st.q && st.cat === "todas" && st.aba !== "fav") {
      const nichoEsp = st.nicho !== "geral" ? r.lista.filter(l => (l.so || []).includes(st.nicho)) : [];
      if (nichoEsp.length) html += `<div class="secao">Específicos de ${esc(nichoNome(st.nicho))}</div><div class="grade">${nichoEsp.map(cardHTML).join("")}</div>`;
      CATS.forEach(c => {
        const itens = r.lista.filter(l => l.c === c.id && !nichoEsp.includes(l));
        if (itens.length) html += `<div class="secao">${esc(c.nome)}</div><div class="grade">${itens.map(cardHTML).join("")}</div>`;
      });
    } else {
      html += `<div class="grade">${r.lista.map(cardHTML).join("")}</div>`;
    }
    html += `<p class="aviso">Guia de consulta baseado nos Pronunciamentos do CPC e na legislação brasileira. Regras tributárias mudam: confira a norma vigente e o plano de contas da empresa antes de lançar.</p>`;
    main.innerHTML = html;
  }

  function telaNormas() {
    const toks = tokens(st.q);
    let lista = CPCS.slice();
    if (toks.length) {
      lista = lista.filter(c => {
        const h = norm([c.cod, c.nome, c.r, (c.p || []).join(" "), c.nbc, c.ifrs].join(" "));
        return toks.every(t => h.includes(raiz(t)) || h.split(" ").some(w => w.startsWith(raiz(t))));
      });
    }
    const imp = c => (st.nicho !== "geral" && (c.n || []).includes(st.nicho)) ? 1 : 0;
    const alvo = c => (c.cod === st.abrirCpc ? 10 : 0);
    lista.sort((a, b) => alvo(b) + imp(b) - alvo(a) - imp(a));
    const main = $("#main");
    if (!lista.length) { main.innerHTML = `<div class="vazio">Nenhuma norma encontrada para “${esc(st.q)}”.</div>`; return; }
    main.innerHTML = `<div class="info"><span>${lista.length} normas${st.nicho !== "geral" ? ` · em destaque as mais importantes para <b>${esc(nichoNome(st.nicho))}</b>` : ""}</span></div>` +
      lista.map(c => {
        const rel = LANC.filter(l => (l.cpc || []).includes(c.cod) && visivelNicho(l));
        const aberto = st.abrirCpc === c.cod ? " open" : "";
        return `<details class="norma${imp(c) ? " destaque" : ""}" id="n-${norm(c.cod).replace(/ /g, "-")}"${aberto}>
          <summary><span class="cod">${esc(c.cod)}</span><span class="nm">${esc(c.nome)}</span>${c.s === "revogado" ? '<span class="tag rev">Revogado</span>' : ""}${imp(c) ? '<span class="tag nicho">Seu nicho</span>' : ""}</summary>
          <div class="corpo">
            <p>${esc(c.r)}</p>
            <ul>${(c.p || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
            <div class="mini">Equivalente CFC: ${esc(c.nbc || "—")}${c.ifrs ? " · Internacional: " + esc(c.ifrs) : ""}</div>
            ${rel.length ? `<h4 style="margin:14px 0 4px;font-size:12px;text-transform:uppercase;color:#5f6f65">Lançamentos ligados a esta norma</h4><div class="relac">${rel.map(l => `<button data-id="${l.id}">${esc(l.t)}</button>`).join("")}</div>` : ""}
            <p style="margin-top:12px"><a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent(c.cod + " " + c.nome + " site:cpc.org.br")}">Abrir texto oficial (cpc.org.br) ↗</a></p>
          </div></details>`;
      }).join("");
    st.abrirCpc = null; // a norma escolhida já aparece aberta no topo da lista
  }

  function telaRegras() {
    $("#main").innerHTML = `<div class="regras">
      <div class="rbox"><h3>A regra de ouro (natureza das contas)</h3>
        <table class="nat"><tr><th>Grupo</th><th>Aumenta com</th><th>Diminui com</th></tr>
        <tr><td>Ativo (bens e direitos)</td><td class="up">Débito</td><td class="dn">Crédito</td></tr>
        <tr><td>Despesas e custos</td><td class="up">Débito</td><td class="dn">Crédito</td></tr>
        <tr><td>Passivo (obrigações)</td><td class="dn">Crédito</td><td class="up">Débito</td></tr>
        <tr><td>Patrimônio líquido</td><td class="dn">Crédito</td><td class="up">Débito</td></tr>
        <tr><td>Receitas</td><td class="dn">Crédito</td><td class="up">Débito</td></tr></table>
        <p class="mini" style="margin-top:8px">Contas redutoras (depreciação acumulada, PECLD, capital a integralizar) funcionam ao contrário do grupo onde estão.</p></div>
      <div class="rbox"><h3>Como montar qualquer lançamento em 4 perguntas</h3><ol>
        <li><b>O que aconteceu?</b> Ex.: “o cliente pagou o boleto”.</li>
        <li><b>Quais contas mudaram?</b> Entrou dinheiro no <i>Banco</i>; diminuiu o direito de receber do <i>Cliente</i>.</li>
        <li><b>Cada conta aumentou ou diminuiu?</b> Banco (ativo) aumentou → débito. Cliente (ativo) diminuiu → crédito.</li>
        <li><b>Débitos = créditos?</b> Sempre. Se não fecha, falta uma conta (juros, desconto, imposto…).</li></ol>
        <div class="lanc"><div class="pt D"><span class="dc">D</span><span class="cn">Bancos conta movimento</span></div><div class="pt C"><span class="dc">C</span><span class="cn">Clientes</span></div></div></div>
      <div class="rbox"><h3>Competência x caixa</h3><p>A contabilidade registra receitas e despesas no mês em que <b>acontecem</b> (venda entregue, serviço consumido), não quando o dinheiro entra ou sai. Por isso existem contas como <i>Clientes</i>, <i>Fornecedores</i>, <i>Contas a pagar</i>, <i>Provisão de férias</i> e <i>Despesas antecipadas</i>.</p></div>
      <div class="rbox"><h3>Receita: quando reconhecer? (CPC 47)</h3><ol>
        <li>Existe contrato com o cliente?</li><li>Quais são as promessas (obrigações de desempenho)?</li><li>Qual o preço?</li><li>Como dividir o preço entre as promessas?</li><li>Reconheça quando (ou à medida que) cumprir cada promessa.</li></ol>
        <p class="mini">Entrega única → receita na entrega. Obra, serviço contínuo, lote/imóvel em construção → ao longo do tempo.</p></div>
      <div class="rbox"><h3>Siglas dos grupos usadas no guia</h3><p>${Object.entries(GRUPOS).map(([k, v]) => `<span class="gr" style="font-size:11px;border:1px solid #e1e7de;border-radius:5px;padding:2px 6px;margin:2px;display:inline-block">${esc(v)}</span>`).join(" ")}</p></div>
      <div class="rbox"><h3>Qual norma minha empresa segue?</h3><ul>
        <li><b>CPCs completos</b>: companhias abertas e grandes empresas (ativo &gt; R$ 240 mi ou receita &gt; R$ 300 mi).</li>
        <li><b>CPC PME (NBC TG 1000)</b>: demais empresas sem obrigação pública de prestar contas.</li>
        <li><b>ITG 1000</b>: opção simplificada para ME e EPP.</li>
        <li><b>ITG 2002</b>: entidades sem fins lucrativos.</li></ul>
        <p class="mini">Regime tributário (Simples, Presumido, Real) muda os impostos, não a norma contábil.</p></div>
    </div>`;
  }

  /* ---------- detalhe ---------- */
  function abrirDetalhe(id, semHash) {
    const l = LANC.find(x => x.id === id);
    if (!l) return;
    const ativos = new Set([st.nicho, st.regime, "geral"]);
    const vars = Object.entries(l.v || {});
    const fav = st.fav.has(l.id);
    $("#folha").innerHTML = `
      <div class="fx"><div><span class="tag">${esc(catNome(l.c))}</span>${(l.so || []).length ? ` <span class="tag nicho">${esc(l.so.map(nichoNome).join(" · "))}</span>` : ""}<h2>${esc(l.t)}</h2></div><button class="fechar" id="fechar" aria-label="Fechar">✕</button></div>
      <div class="bloco"><h4>Lançamento</h4>${blocoPartidas(l)}</div>
      ${l.ex ? `<div class="bloco"><h4>Exemplo</h4><div class="exemplo">${esc(l.ex)}</div></div>` : ""}
      <div class="bloco"><h4>Por que é assim</h4><p>${esc(l.x)}</p></div>
      ${vars.length ? `<div class="bloco"><h4>Variações por nicho / regime</h4>${vars.map(([k, v]) => `<div class="varl${ativos.has(k) && k !== "geral" ? " sel" : ""}"><b>${k === "geral" ? "Observação geral" : esc(nichoNome(k))}</b>${v.x ? `<p>${esc(v.x)}</p>` : ""}${blocoPartidas(v)}</div>`).join("")}</div>` : ""}
      ${(l.cpc || []).length ? `<div class="bloco"><h4>Normas</h4><div class="rodape">${l.cpc.map(c => `<button class="cpcb" data-cpc="${esc(c)}">${esc(c)} ↗</button>`).join("")}</div></div>` : ""}
      <div class="acoes">
        <button class="btn pri" id="copiar">Copiar lançamento</button>
        <button class="btn" id="favoritar">${fav ? "★ Favorito" : "☆ Favoritar"}</button>
        <button class="btn" id="compartilhar">Compartilhar link</button>
      </div>`;
    $("#veu").classList.add("on");
    document.body.style.overflow = "hidden";
    if (!semHash) history.pushState({ d: id }, "", "#l/" + id);
    $("#fechar").onclick = () => history.back();
    $("#copiar").onclick = () => {
      let txt = l.t + "\n\n" + textoPartidas(l);
      variacoesAtivas(l).forEach(([k, v]) => { if (v.p || v.e) txt += `\n\n[${k === "geral" ? "Obs." : nichoNome(k)}]\n` + textoPartidas(v); });
      copiar(txt);
    };
    $("#favoritar").onclick = e => {
      if (st.fav.has(l.id)) st.fav.delete(l.id); else st.fav.add(l.id);
      ls.set("fav", [...st.fav]);
      e.target.textContent = st.fav.has(l.id) ? "★ Favorito" : "☆ Favoritar";
      render();
    };
    $("#compartilhar").onclick = () => {
      const url = location.href.split("#")[0] + "#l/" + l.id;
      if (navigator.share) navigator.share({ title: l.t, url }).catch(() => {}); else copiar(url, "Link copiado");
    };
    $("#folha").querySelectorAll("[data-cpc]").forEach(b => b.onclick = () => { fecharDetalhe(true); irNorma(b.dataset.cpc); });
    $("#folha").scrollTop = 0;
  }
  function fecharDetalhe(semVoltar) {
    $("#veu").classList.remove("on");
    document.body.style.overflow = "";
    if (semVoltar && location.hash.startsWith("#l/")) history.replaceState(null, "", location.pathname + location.search);
  }
  function irNorma(cod) { st.abrirCpc = cod; st.q = ""; $("#q").value = ""; trocarAba("normas"); }

  function copiar(txt, msg) {
    const ok = () => toast(msg || "Copiado!");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, () => fallback());
    else fallback();
    function fallback() { const t = document.createElement("textarea"); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); ok(); } catch (e) {} t.remove(); }
  }
  let tId;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tId); tId = setTimeout(() => t.classList.remove("on"), 1600); }

  /* ---------- controles ---------- */
  function chips() {
    $("#nichos").innerHTML = NICHOS.map(n => `<button class="chip${st.nicho === n.id ? " on" : ""}" data-n="${n.id}">${n.ic} ${esc(n.nome)}</button>`).join("");
    $("#regimes").innerHTML = REGIMES.map(r => `<button class="chip reg${st.regime === r.id ? " on" : ""}" data-r="${r.id}">${esc(r.nome)}</button>`).join("");
    $("#cats").innerHTML = [{ id: "todas", nome: "Todos" }].concat(CATS).map(c => `<button class="chip cat${st.cat === c.id ? " on" : ""}" data-c="${c.id}">${esc(c.nome)}</button>`).join("");
    $("#linhaCat").style.display = st.aba === "normas" || st.aba === "regras" ? "none" : "";
    $("#filtros").style.display = st.aba === "regras" ? "none" : "";
    const sel = $("#nichos .on"); if (sel && sel.scrollIntoViewIfNeeded) sel.scrollIntoViewIfNeeded();
  }
  function sugestoes() {
    const base = st.aba === "normas"
      ? ["receita", "arrendamento", "estoques", "provisão", "imobilizado", "valor justo"]
      : ["recebimento de cliente", "venda", "folha de pagamento", "pró-labore", "depreciação", "distribuição de lucros", "aluguel", "empréstimo"];
    const extra = { loteamento: ["venda de lote", "distrato", "infraestrutura"], incorporacao: ["POC", "RET", "permuta"], construcao: ["medição de obra"], agro: ["ativo biológico", "Funrural"], saude: ["glosa", "repasse médico"], tecnologia: ["assinatura anual", "software"], alimentacao: ["gorjeta", "delivery"], transporte: ["frete", "combustível"], imobiliaria: ["receita de aluguel", "propriedade para investimento"], terceiro: ["doação recebida"], servicos: ["retenção", "RPA"], comercio: ["cartão", "compra de mercadoria"], industria: ["produção", "matéria-prima"] }[st.nicho] || [];
    const lista = st.aba === "normas" ? base : extra.concat(base).slice(0, 8);
    $("#sugest").innerHTML = st.aba === "regras" ? "" : lista.map(s => `<button data-s="${esc(s)}">${esc(s)}</button>`).join("");
  }
  function trocarAba(a, semHash) {
    st.aba = a;
    document.querySelectorAll("[data-aba]").forEach(b => b.classList.toggle("on", b.dataset.aba === a));
    $("#q").placeholder = a === "normas" ? "Pesquisar norma: ex. CPC 47, estoques, arrendamento…" : "Ex.: recebimento de cliente, folha, venda de lote…";
    if (!semHash) history.replaceState(null, "", a === "lanc" ? location.pathname + location.search : "#" + a);
    render();
    window.scrollTo({ top: 0 });
  }
  function render() {
    chips(); sugestoes();
    $("#limpar").style.display = st.q ? "block" : "none";
    if (st.aba === "normas") telaNormas();
    else if (st.aba === "regras") telaRegras();
    else telaLanc();
  }

  let deb;
  $("#q").addEventListener("input", e => { clearTimeout(deb); deb = setTimeout(() => { st.q = e.target.value; if (st.aba === "regras") trocarAba("lanc"); else render(); }, 120); });
  $("#q").addEventListener("keydown", e => { if (e.key === "Enter") e.target.blur(); });
  $("#limpar").onclick = () => { $("#q").value = ""; st.q = ""; render(); $("#q").focus(); };
  document.addEventListener("click", e => {
    const b = e.target.closest("button, .card");
    if (!b) return;
    if (b.dataset.aba) return trocarAba(b.dataset.aba);
    if (b.dataset.n) { st.nicho = b.dataset.n; ls.set("nicho", st.nicho); return render(); }
    if (b.dataset.r) { st.regime = b.dataset.r; ls.set("regime", st.regime); return render(); }
    if (b.dataset.c) { st.cat = b.dataset.c; return render(); }
    if (b.dataset.s) { $("#q").value = b.dataset.s; st.q = b.dataset.s; if (st.aba === "fav" || st.aba === "regras") st.aba = "lanc"; trocarAba(st.aba); return; }
    if (b.dataset.cpc && !b.closest("#folha")) return irNorma(b.dataset.cpc);
    if (b.dataset.id) return abrirDetalhe(b.dataset.id);
  });
  $("#veu").addEventListener("click", e => { if (e.target.id === "veu") history.back(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#veu").classList.contains("on")) history.back(); });

  function rota() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith("l/")) { if (st.aba === "normas" || st.aba === "regras") trocarAba("lanc", true); abrirDetalhe(h.slice(2), true); return; }
    fecharDetalhe();
    if (["normas", "regras", "fav"].includes(h)) { if (st.aba !== h) trocarAba(h, true); }
    else if (st.aba !== "lanc" && !h) trocarAba("lanc", true);
  }
  window.addEventListener("popstate", rota);

  trocarAba("lanc", true);
  rota();

  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
