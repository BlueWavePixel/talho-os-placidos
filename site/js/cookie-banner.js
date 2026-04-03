/**
 * Banner de Cookies — Lei 46/2012 e RGPD
 * Talho Os Plácidos
 */
(function () {
  var CONSENT_KEY = "placidos_cookie_consent";

  // Estilos (banner + botão preferências)
  var style = document.createElement("style");
  style.textContent =
    "#cookie-banner{position:fixed;bottom:0;left:0;right:0;z-index:9999;padding:16px;animation:cookieSlideUp .5s ease-out}" +
    "@keyframes cookieSlideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}" +
    "#cookie-banner.cookie-hiding{animation:cookieSlideDown .3s ease-in forwards}" +
    "@keyframes cookieSlideDown{from{transform:translateY(0);opacity:1}to{transform:translateY(100%);opacity:0}}" +
    ".cookie-inner{max-width:900px;margin:0 auto;background:rgba(26,42,58,.97);backdrop-filter:blur(12px);border:1px solid rgba(0,229,255,.15);border-radius:16px;padding:20px 24px;box-shadow:0 8px 32px rgba(0,0,0,.4);display:flex;flex-wrap:wrap;align-items:center;gap:16px}" +
    ".cookie-text{flex:1;min-width:0;display:flex;gap:12px;align-items:flex-start}" +
    ".cookie-text svg{width:24px;height:24px;flex-shrink:0;color:#00E5FF;margin-top:2px}" +
    ".cookie-text p{color:#e0e0e0;font-size:13px;line-height:1.5;margin:0}" +
    ".cookie-text strong{color:#fff}" +
    ".cookie-sub{margin-top:6px!important;font-size:12px!important;color:#999!important}" +
    ".cookie-sub a{color:#00E5FF;text-decoration:none}" +
    ".cookie-sub a:hover{text-decoration:underline}" +
    ".cookie-btns{display:flex;gap:8px;flex-shrink:0}" +
    ".cookie-reject{padding:8px 16px;font-size:13px;color:#999;background:transparent;border:1px solid #555;border-radius:8px;cursor:pointer;transition:all .2s}" +
    ".cookie-reject:hover{color:#fff;border-color:#999}" +
    ".cookie-accept{padding:8px 20px;font-size:13px;font-weight:600;color:#1a2a3a;background:#00E5FF;border:none;border-radius:8px;cursor:pointer;transition:all .2s}" +
    ".cookie-accept:hover{box-shadow:0 4px 16px rgba(0,229,255,.3)}" +
    "@media(max-width:640px){.cookie-inner{flex-direction:column}.cookie-btns{width:100%;justify-content:flex-end}}" +
    "#cookie-prefs-btn{position:fixed;bottom:16px;z-index:9998;width:36px;height:36px;background:rgba(26,42,58,.7);backdrop-filter:blur(8px);border:1px solid rgba(0,229,255,.15);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s;box-shadow:0 2px 8px rgba(0,0,0,.2);opacity:.6}" +
    "#cookie-prefs-btn.cookie-pos-left{left:16px}" +
    "#cookie-prefs-btn.cookie-pos-center{left:50%;transform:translateX(-50%)}" +
    "#cookie-prefs-btn:hover{opacity:1;border-color:rgba(0,229,255,.5);box-shadow:0 4px 16px rgba(0,229,255,.2)}" +
    "#cookie-prefs-btn svg{width:16px;height:16px;color:#999;transition:color .2s}" +
    "#cookie-prefs-btn:hover svg{color:#00E5FF}";
  document.head.appendChild(style);

  var bannerActive = false;

  function hideBanner(banner) {
    bannerActive = false;
    banner.classList.add("cookie-hiding");
    setTimeout(function () { banner.remove(); showPrefsButton(); }, 300);
  }

  function showPrefsButton() {
    if (document.getElementById("cookie-prefs-btn")) return;
    var btn = document.createElement("button");
    btn.id = "cookie-prefs-btn";
    btn.className = /encomendas/i.test(location.pathname) ? "cookie-pos-center" : "cookie-pos-left";
    btn.setAttribute("aria-label", "Preferências de cookies");
    btn.setAttribute("title", "Preferências de cookies");

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var gear1 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    gear1.setAttribute("cx", "12"); gear1.setAttribute("cy", "12"); gear1.setAttribute("r", "3");
    var gear2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    gear2.setAttribute("d", "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z");
    svg.appendChild(gear1);
    svg.appendChild(gear2);
    btn.appendChild(svg);

    btn.addEventListener("click", function () {
      if (bannerActive) return;
      btn.remove();
      showBanner();
    });

    document.body.appendChild(btn);
  }

  function buildBanner() {
    var banner = document.createElement("div");
    banner.id = "cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Consentimento de cookies");

    var inner = document.createElement("div");
    inner.className = "cookie-inner";

    var textWrap = document.createElement("div");
    textWrap.className = "cookie-text";

    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    var path1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path1.setAttribute("d", "M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5");
    var path2 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    path2.setAttribute("cx", "8.5"); path2.setAttribute("cy", "8.5"); path2.setAttribute("r", "0.5");
    var path3 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    path3.setAttribute("cx", "16"); path3.setAttribute("cy", "15.5"); path3.setAttribute("r", "0.5");
    var path4 = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    path4.setAttribute("cx", "12"); path4.setAttribute("cy", "12"); path4.setAttribute("r", "0.5");
    icon.appendChild(path1);
    icon.appendChild(path2);
    icon.appendChild(path3);
    icon.appendChild(path4);

    var textDiv = document.createElement("div");

    var p1 = document.createElement("p");
    p1.appendChild(document.createTextNode("Este website utiliza apenas "));
    var strong = document.createElement("strong");
    strong.textContent = "cookies técnicos essenciais";
    p1.appendChild(strong);
    p1.appendChild(document.createTextNode(" para o seu correto funcionamento. Não utilizamos cookies de rastreamento ou publicidade."));

    var p2 = document.createElement("p");
    p2.className = "cookie-sub";
    p2.appendChild(document.createTextNode("Saiba mais na nossa "));
    var link = document.createElement("a");
    link.href = "#";
    link.textContent = "Política de Privacidade";
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var modal = document.getElementById("modal-privacidade");
      if (modal) modal.style.display = "flex";
    });
    p2.appendChild(link);
    p2.appendChild(document.createTextNode(" — Secção 8: Cookies."));

    textDiv.appendChild(p1);
    textDiv.appendChild(p2);
    textWrap.appendChild(icon);
    textWrap.appendChild(textDiv);

    var btns = document.createElement("div");
    btns.className = "cookie-btns";

    var btnReject = document.createElement("button");
    btnReject.className = "cookie-reject";
    btnReject.textContent = "Rejeitar";
    btnReject.addEventListener("click", function () {
      localStorage.setItem(CONSENT_KEY, "rejected");
      hideBanner(banner);
    });

    var btnAccept = document.createElement("button");
    btnAccept.className = "cookie-accept";
    btnAccept.textContent = "Aceitar";
    btnAccept.addEventListener("click", function () {
      localStorage.setItem(CONSENT_KEY, "accepted");
      hideBanner(banner);
    });

    btns.appendChild(btnReject);
    btns.appendChild(btnAccept);

    inner.appendChild(textWrap);
    inner.appendChild(btns);
    banner.appendChild(inner);

    return banner;
  }

  function showBanner() {
    bannerActive = true;
    document.body.appendChild(buildBanner());
  }

  // Primeira visita: mostrar banner com delay
  // Visita seguinte: mostrar só o botão de preferências
  if (!localStorage.getItem(CONSENT_KEY)) {
    setTimeout(function () { showBanner(); }, 800);
  } else {
    showPrefsButton();
  }
})();
