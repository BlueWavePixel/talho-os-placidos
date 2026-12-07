/**
 * Consentimento de cookies · caixa central · Talho Os Plácidos.
 * Motor partilhado: bluewavepixel-site/clientes-partilhado/consentimento (sync.sh).
 * Aqui só se edita o bloco CFG.
 * Caminho do CSS relativo: o site é servido na raiz do cPanel e as páginas
 * (index, encomendas, minhas-encomendas) estão todas na raiz.
 */
(function () {
  "use strict";

  var CFG = {
    prefix: "tp",
    key: "tp_cookie_consent",
    oldKeys: [],
    ga4: "G-GWQ7GLFQCH",
    gtm: "",
    css: "css/consent.css?v=20261207",
    // Mesmo mecanismo dos links do footer: abrir o modal legal com .active.
    privacy: function () {
      var m = document.getElementById("modal-privacidade");
      if (m) { m.classList.add("active"); return m; }
      location.href = "/"; // páginas sem modal legal (minhas-encomendas, erros)
      return null;
    },
    skipPaths: null,
    extra: null
  };

  /* ==== MOTOR · igual em todos os sites · não editar aqui (ver cabeçalho) ==== */

  if (!CFG.ga4 && !CFG.gtm) return;

  var P = CFG.prefix;
  var CATS = [];
  if (CFG.ga4) CATS.push({
    id: "analytics",
    nome: "Estatística (Google Analytics)",
    txt: "mostra-nos que páginas são úteis a quem nos procura, para melhorarmos o site."
  });
  if (CFG.gtm) CATS.push({
    id: "ads",
    nome: "Publicidade (Google Ads)",
    txt: "diz-nos que anúncios trazem contactos e permite mostrar anúncios a quem já visitou o site."
  });

  var VALID = { accepted: 1, rejected: 1, analytics: 1, ads: 1 };
  var current = null;
  var loadedGa = false;
  var loadedGtm = false;
  var box = null;
  var closable = false;
  var lastFocus = null;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    wait_for_update: 500
  });

  function $(id) { return document.getElementById(P + "-" + id); }

  function read() {
    try {
      var v = localStorage.getItem(CFG.key);
      return VALID[v] ? v : null;
    } catch (e) { return null; }
  }
  function write(v) {
    try { localStorage.setItem(CFG.key, v); } catch (e) { /* ignora */ }
  }

  function has(state, cat) {
    if (cat === "analytics" && !CFG.ga4) return false;
    if (cat === "ads" && !CFG.gtm) return false;
    return state === "accepted" || state === cat;
  }

  function encode(a, m) {
    if ((!CFG.ga4 || a) && (!CFG.gtm || m)) return "accepted";
    if (!a && !m) return "rejected";
    return a ? "analytics" : "ads";
  }

  function migrate() {
    try {
      (CFG.oldKeys || []).forEach(function (k) {
        var old = localStorage.getItem(k);
        if (old === "rejected" && !localStorage.getItem(CFG.key)) localStorage.setItem(CFG.key, "rejected");
        if (old !== null) localStorage.removeItem(k);
      });
    } catch (e) { /* ignora */ }
  }

  function addScript(src, id) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    if (id) s.id = id;
    document.head.appendChild(s);
  }

  function loadGa() {
    if (loadedGa) return;
    window["ga-disable-" + CFG.ga4] = false;
    gtag("js", new Date());
    gtag("config", CFG.ga4);
    addScript("https://www.googletagmanager.com/gtag/js?id=" + CFG.ga4);
    loadedGa = true;
  }

  function loadGtm() {
    if (loadedGtm) return;
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    addScript("https://www.googletagmanager.com/gtm.js?id=" + CFG.gtm, P + "-gtm");
    loadedGtm = true;
  }

  // O GA escolhe o domínio mais largo possível: tentar todos os sufixos.
  function clearCookies(prefix) {
    try {
      var parts = location.hostname.split(".");
      var domains = [""];
      for (var i = 0; i <= parts.length - 2; i++) {
        var suffix = parts.slice(i).join(".");
        domains.push("; domain=" + suffix, "; domain=." + suffix);
      }
      document.cookie.split(";").forEach(function (c) {
        var name = c.split("=")[0].trim();
        if (name.indexOf(prefix) !== 0) return;
        domains.forEach(function (d) {
          document.cookie = name + "=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT" + d;
        });
      });
    } catch (e) { /* ignora */ }
  }

  function apply(state) {
    var a = has(state, "analytics");
    var m = has(state, "ads");
    gtag("consent", "update", {
      analytics_storage: a ? "granted" : "denied",
      ad_storage: m ? "granted" : "denied",
      ad_user_data: m ? "granted" : "denied",
      ad_personalization: m ? "granted" : "denied"
    });
    if (CFG.ga4) {
      if (a) loadGa();
      else { window["ga-disable-" + CFG.ga4] = true; clearCookies("_ga"); }
    }
    if (CFG.gtm) {
      if (m) loadGtm();
      else clearCookies("_gcl");
    }
  }

  function choose(state) {
    var revoked = (loadedGa && !has(state, "analytics")) || (loadedGtm && !has(state, "ads"));
    write(state);
    current = state;
    closeBox();
    apply(state);
    // Um script da Google já carregado não se descarrega: recomeçar a página.
    if (revoked) { location.reload(); return; }
    showPrefs();
  }

  function lock(on) {
    document.documentElement.classList[on ? "add" : "remove"](P + "-lock");
  }

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }

  function build() {
    var lista = CATS.map(function (c) {
      return "<li><strong>" + c.nome + ":</strong> " + c.txt + "</li>";
    }).join("");
    var caixas = CATS.map(function (c) {
      return '<label class="' + P + '-cat"><input type="checkbox" id="' + P + "-cat-" + c.id + '">' +
        "<span><strong>" + c.nome + "</strong><br>" + c.txt + "</span></label>";
    }).join("");
    var pagina = typeof CFG.privacy === "string";
    var privHref = pagina ? esc(CFG.privacy) : "#";
    var privAttr = pagina ? ' target="_blank" rel="noopener"' : "";

    var wrap = document.createElement("div");
    wrap.id = P + "-cookies";
    wrap.className = P + "-overlay";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", P + "-title");
    wrap.innerHTML =
      '<div class="' + P + '-box" tabindex="-1">' +
        '<button type="button" id="' + P + '-close" class="' + P + '-close" aria-label="Fechar" hidden>&times;</button>' +
        '<h2 id="' + P + '-title" class="' + P + '-title">Ajude-nos a melhorar este site</h2>' +
        '<div id="' + P + '-main">' +
          "<p>Usamos cookies essenciais ao funcionamento do site. Com a sua autorização, usamos também:</p>" +
          '<ul class="' + P + '-list">' + lista + "</ul>" +
          '<p class="' + P + '-note">Pode mudar de ideias quando quiser no botão 🍪 no canto do ecrã.</p>' +
          '<div class="' + P + '-actions">' +
            '<button type="button" id="' + P + '-reject" class="' + P + '-btn">Rejeitar</button>' +
            '<button type="button" id="' + P + '-accept" class="' + P + '-btn">Aceitar</button>' +
          "</div>" +
          '<p class="' + P + '-links">' +
            '<button type="button" id="' + P + '-custom" class="' + P + '-link">Personalizar</button>' +
            ' · <a id="' + P + '-privacy" class="' + P + '-link" href="' + privHref + '"' + privAttr + ">Política de Privacidade</a>" +
          "</p>" +
        "</div>" +
        '<div id="' + P + '-panel" hidden>' +
          "<p>Escolha o que autoriza. Os cookies essenciais estão sempre ativos, porque o site não funciona sem eles.</p>" +
          '<label class="' + P + "-cat " + P + '-cat-fixed"><input type="checkbox" checked disabled>' +
            "<span><strong>Essenciais</strong><br>sempre ativos.</span></label>" +
          caixas +
          '<div class="' + P + '-actions">' +
            '<button type="button" id="' + P + '-back" class="' + P + '-btn">Voltar</button>' +
            '<button type="button" id="' + P + '-save" class="' + P + '-btn">Guardar escolhas</button>' +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(wrap);

    $("accept").addEventListener("click", function () { choose("accepted"); });
    $("reject").addEventListener("click", function () { choose("rejected"); });
    $("close").addEventListener("click", function () { closeBox(); showPrefs(); });
    $("custom").addEventListener("click", function () { panel(true); });
    $("back").addEventListener("click", function () { panel(false); });
    $("save").addEventListener("click", function () {
      var a = $("cat-analytics");
      var m = $("cat-ads");
      choose(encode(!!(a && a.checked), !!(m && m.checked)));
    });
    if (!pagina) {
      $("privacy").addEventListener("click", function (e) {
        e.preventDefault();
        var modal = CFG.privacy();
        if (modal) waitPrivacy(modal);
      });
    }
    wrap.addEventListener("keydown", onKey);
    return wrap;
  }

  function panel(on) {
    $("main").hidden = on;
    $("panel").hidden = !on;
    if (on) {
      CATS.forEach(function (c) { $("cat-" + c.id).checked = closable && has(current, c.id); });
      $("save").focus();
    } else {
      $("custom").focus();
    }
  }

  function focusables() {
    return Array.prototype.filter.call(
      box.querySelectorAll("button, a[href], input:not([disabled])"),
      function (el) { return el.getClientRects().length > 0; }
    );
  }

  function onKey(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      if (closable) { closeBox(); showPrefs(); }
      return;
    }
    if (e.key !== "Tab") return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0];
    var last = f[f.length - 1];
    var inside = box.contains(document.activeElement) && document.activeElement !== box.firstChild;
    if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
  }

  // Política em modal do próprio site: a caixa sai da frente enquanto se lê.
  function visible(el) {
    return !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  }
  function waitPrivacy(modal) {
    box.hidden = true;
    lock(false);
    var t = setInterval(function () {
      if (visible(modal) || !box) return;
      clearInterval(t);
      box.hidden = false;
      lock(true);
      $("privacy").focus();
    }, 300);
  }

  function openBox(canClose) {
    if (box) return;
    closable = !!canClose;
    lastFocus = document.activeElement;
    var prefs = $("prefs");
    if (prefs) prefs.remove();
    box = build();
    $("close").hidden = !closable;
    lock(true);
    box.firstChild.focus();
  }

  function closeBox() {
    if (!box) return;
    box.remove();
    box = null;
    lock(false);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  function showPrefs() {
    if ($("prefs")) return;
    var btn = document.createElement("button");
    btn.id = P + "-prefs";
    btn.type = "button";
    btn.title = "Preferências de cookies";
    btn.setAttribute("aria-label", "Preferências de cookies");
    btn.textContent = "🍪";
    btn.addEventListener("click", function () { openBox(true); });
    document.body.appendChild(btn);
  }

  function init() {
    migrate();
    current = read();
    var cssPronto = false;
    var tempoPronto = false;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = CFG.css;
    // A caixa só abre com o CSS carregado, senão aparecia sem estilo.
    link.onload = link.onerror = function () { cssPronto = true; talvez(); };
    document.head.appendChild(link);

    if (current) apply(current);
    if (typeof CFG.extra === "function") {
      try { CFG.extra({ granted: function (cat) { return has(current, cat); } }); } catch (e) { /* ignora */ }
    }
    if (current || (CFG.skipPaths && CFG.skipPaths.test(location.pathname))) {
      showPrefs();
      return;
    }
    setTimeout(function () { tempoPronto = true; talvez(); }, 700);
    // Nem antes de as fontes do site chegarem: se a caixa já estiver aberta quando
    // a webfont troca, o texto dela reorganiza-se e a caixa salta (na Grelha dava
    // CLS de 0,197). Espera no máximo 3 s, para uma fonte lenta não a adiar demais.
    var fontesProntas = !(document.fonts && document.fonts.ready);
    if (!fontesProntas) {
      var fim = function () { if (!fontesProntas) { fontesProntas = true; talvez(); } };
      // fonts.ready só serve depois do load: antes disso a fonte pode ainda nem ter
      // sido pedida, e aí resolve logo.
      var esperar = function () { document.fonts.ready.then(fim, fim); };
      if (document.readyState === "complete") esperar();
      else window.addEventListener("load", esperar);
      setTimeout(fim, 3000);
    }
    function talvez() {
      if (cssPronto && tempoPronto && fontesProntas && !read()) openBox(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
