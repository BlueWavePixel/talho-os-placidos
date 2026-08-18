/**
 * Consentimento de cookies + GA4 (Talho Os Plácidos).
 * Autónomo: injeta o banner, o botão de preferências e o estilo.
 * O gtag.js SÓ carrega depois de o visitante aceitar (Lei 46/2012 / RGPD);
 * rejeitar (ou retirar o consentimento) apaga os cookies _ga já criados.
 * GA4_ID vazio = tudo desligado, o banner nem aparece.
 */
(function () {
  "use strict";

  var GA4_ID = "G-GWQ7GLFQCH";
  var KEY = "tp_cookie_consent";

  if (!GA4_ID) return;

  var loaded = false;

  function consent() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function loadGa() {
    if (loaded) return;
    window["ga-disable-" + GA4_ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA4_ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA4_ID;
    document.head.appendChild(s);
    loaded = true;
  }

  function disableGa() {
    window["ga-disable-" + GA4_ID] = true;
    try {
      // Tentar apagar em todos os sufixos do hostname: o GA escolhe o domínio
      // mais largo possível (em previews *.pages.dev não é o eTLD+1 clássico).
      var parts = location.hostname.split(".");
      var domains = [""];
      for (var i = 0; i <= parts.length - 2; i++) {
        var suffix = parts.slice(i).join(".");
        domains.push("; domain=" + suffix, "; domain=." + suffix);
      }
      document.cookie.split(";").forEach(function (c) {
        var name = c.split("=")[0].trim();
        if (name.indexOf("_ga") !== 0) return;
        domains.forEach(function (d) {
          document.cookie = name + "=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT" + d;
        });
      });
    } catch (e) { /* ignora */ }
  }

  var css =
    "#tp-cookies{position:fixed;bottom:0;left:0;right:0;z-index:9999;padding:16px;font-family:inherit}" +
    "#tp-cookies .tp-box{max-width:720px;margin:0 auto;background:#A30000;color:#FFFFFF;border:1px solid rgba(224,169,59,.45);border-radius:12px;padding:18px 20px;box-shadow:0 8px 30px rgba(0,0,0,.35)}" +
    "#tp-cookies p{margin:0 0 12px;font-size:.9rem;line-height:1.5}" +
    "#tp-cookies a{color:#E0A93B;font-weight:600;text-decoration:underline}" +
    "#tp-cookies .tp-actions{display:flex;gap:10px;flex-wrap:wrap}" +
    "#tp-cookies button{cursor:pointer;border-radius:8px;padding:9px 18px;font-size:.9rem;border:1px solid transparent;min-height:44px}" +
    "#tp-accept{background:#E0A93B;color:#1A1A1A;font-weight:600}" +
    "#tp-reject{background:transparent;color:#FFFFFF;border-color:rgba(255,255,255,.5)}" +
    "#tp-prefs{position:fixed;bottom:14px;left:14px;z-index:9998;width:42px;height:42px;border-radius:50%;background:#A30000;color:#E0A93B;border:1px solid rgba(224,169,59,.45);cursor:pointer;font-size:1.1rem;box-shadow:0 4px 14px rgba(0,0,0,.25)}";

  function showBanner() {
    if (document.getElementById("tp-cookies")) return;
    var wrap = document.createElement("div");
    wrap.id = "tp-cookies";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "Consentimento de cookies");
    wrap.innerHTML =
      '<div class="tp-box"><p>Este website utiliza cookies técnicos essenciais e, apenas com o seu consentimento, ' +
      "cookies de análise estatística (Google Analytics) para percebermos como o site é utilizado. " +
      'Saiba mais na <a href="#" id="tp-privacy-link">Política de Privacidade</a>.</p>' +
      '<div class="tp-actions"><button id="tp-accept">Aceitar</button><button id="tp-reject">Rejeitar</button></div></div>';
    document.body.appendChild(wrap);
    document.getElementById("tp-privacy-link").addEventListener("click", function (e) {
      e.preventDefault();
      // Mesmo mecanismo dos links do footer: abrir o modal legal com .active.
      var modal = document.getElementById("modal-privacidade");
      if (modal) { modal.classList.add("active"); return; }
      // Páginas sem modal legal próprio (minhas-encomendas, erros): ir à home.
      location.href = "/";
    });
    document.getElementById("tp-accept").addEventListener("click", function () {
      try { localStorage.setItem(KEY, "accepted"); } catch (e) { /* ignora */ }
      wrap.remove();
      loadGa();
      showPrefsButton();
    });
    document.getElementById("tp-reject").addEventListener("click", function () {
      try { localStorage.setItem(KEY, "rejected"); } catch (e) { /* ignora */ }
      wrap.remove();
      disableGa();
      showPrefsButton();
    });
  }

  function showPrefsButton() {
    if (document.getElementById("tp-prefs")) return;
    var btn = document.createElement("button");
    btn.id = "tp-prefs";
    btn.type = "button";
    btn.title = "Preferências de cookies";
    btn.setAttribute("aria-label", "Preferências de cookies");
    btn.textContent = "🍪";
    btn.addEventListener("click", function () {
      btn.remove();
      showBanner();
    });
    document.body.appendChild(btn);
  }

  function init() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    var state = consent();
    if (state === "accepted") {
      loadGa();
      showPrefsButton();
    } else if (state === "rejected") {
      disableGa();
      showPrefsButton();
    } else {
      setTimeout(showBanner, 700);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
