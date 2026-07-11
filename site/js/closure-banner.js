/**
 * Banner de Férias de Verão 2026 - Talho Os Plácidos
 * Mostra barra no topo em todas as páginas + caixa destacada na homepage.
 * Aviso antecipado já desde já (Julho), troca para "fechado" a partir de 09/08,
 * remove-se a partir da reabertura em 25/08 (Europe/Lisbon).
 */
(function () {
  var DISMISS_KEY = "placidos_vacation_2026_dismissed";

  function getState() {
    function lisbonNow() {
      try {
        var s = new Date().toLocaleString("en-US", { timeZone: "Europe/Lisbon" });
        return new Date(s);
      } catch (e) {
        return new Date();
      }
    }
    var now = lisbonNow();
    var preStart = new Date(2026, 6, 1, 0, 0, 0);
    var closedStart = new Date(2026, 7, 9, 0, 0, 0);
    var reopenDate = new Date(2026, 7, 25, 0, 0, 0);
    if (now < preStart || now >= reopenDate) return null;
    if (now >= closedStart) return "closed";
    return "pre";
  }

  var state = getState();
  if (!state) return;
  if (sessionStorage.getItem(DISMISS_KEY) === state) return;

  var DATES = [
    { d: "Sábado, 8 de agosto", t: "Último dia de trabalho antes das férias" },
    { d: "9 a 24 de agosto", t: "Encerrado para férias" },
    { d: "Terça, 25 de agosto", t: "Reabertura, com tudo!" }
  ];

  var style = document.createElement("style");
  style.textContent =
    "#closure-banner{position:fixed;top:0;left:0;right:0;z-index:10000;animation:clsSlideDown .6s ease-out}" +
    "@keyframes clsSlideDown{from{transform:translateY(-100%);opacity:0}to{transform:translateY(0);opacity:1}}" +
    "#closure-banner.cls-hiding{animation:clsSlideUp .35s ease-in forwards}" +
    "@keyframes clsSlideUp{from{transform:translateY(0);opacity:1}to{transform:translateY(-100%);opacity:0}}" +
    ".cls-inner{background:linear-gradient(135deg,#8B1A1A 0%,#5c1212 100%);color:#fff;padding:12px 20px;display:flex;align-items:center;justify-content:center;gap:14px;box-shadow:0 4px 20px rgba(0,0,0,.35);border-bottom:2px solid #FFC857}" +
    ".cls-msg{font-size:14px;line-height:1.5;text-align:center;font-family:inherit;margin:0}" +
    ".cls-msg strong{color:#FFC857}" +
    ".cls-icon{font-size:20px;flex-shrink:0}" +
    ".cls-close{background:none;border:1px solid rgba(255,255,255,.35);border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:all .2s;padding:0;margin-left:6px;color:#fff}" +
    ".cls-close:hover{border-color:#FFC857;background:rgba(255,200,87,.15)}" +
    ".cls-close svg{width:14px;height:14px}" +
    "@media(max-width:600px){.cls-inner{padding:10px 14px;gap:10px}.cls-msg{font-size:13px}}" +
    ".cls-box{max-width:820px;margin:0 auto 48px;background:linear-gradient(135deg,#1a2a3a 0%,#0f1a24 100%);border:2px solid #FFC857;border-radius:14px;padding:28px 32px;box-shadow:0 10px 40px rgba(0,0,0,.35);color:#e8e8e8;font-family:inherit}" +
    ".cls-box-header{display:flex;align-items:center;gap:12px;margin-bottom:16px}" +
    ".cls-box-icon{width:44px;height:44px;background:#8B1A1A;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;border:2px solid #FFC857}" +
    ".cls-box-title{font-size:20px;font-weight:700;color:#FFC857;margin:0;letter-spacing:.3px}" +
    ".cls-box-tagline{font-size:12px;font-style:italic;color:#c8d0d8;margin:2px 0 0;letter-spacing:.2px}" +
    ".cls-box-intro{font-size:15px;line-height:1.55;margin:0 0 14px;color:#e8e8e8}" +
    ".cls-box-intro strong{color:#FFC857;font-weight:700}" +
    ".cls-box-list{list-style:none;padding:0;margin:0 0 16px}" +
    ".cls-box-list li{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;margin-bottom:6px;background:rgba(255,200,87,.08);border-left:3px solid #FFC857;border-radius:4px;font-size:15px;line-height:1.5}" +
    ".cls-box-list li strong{color:#FFC857;font-weight:700}" +
    ".cls-box-outro{font-size:14px;line-height:1.5;margin:0;color:#c8d0d8;font-style:italic}" +
    "@media(max-width:600px){.cls-box{margin:0 16px 32px;padding:22px 20px}.cls-box-title{font-size:17px}.cls-box-intro,.cls-box-list li{font-size:14px}}";
  document.head.appendChild(style);

  var banner = document.createElement("div");
  banner.id = "closure-banner";
  banner.setAttribute("role", "banner");
  banner.setAttribute("aria-label", "Aviso de férias");

  var inner = document.createElement("div");
  inner.className = "cls-inner";

  var icon = document.createElement("span");
  icon.className = "cls-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = state === "pre" ? "\u{1F334}" : "\u{1F3D6}️";

  var msg = document.createElement("p");
  msg.className = "cls-msg";
  msg.appendChild(document.createTextNode("O "));
  var strong = document.createElement("strong");
  strong.textContent = "Talho Os Plácidos";
  msg.appendChild(strong);
  if (state === "pre") {
    msg.appendChild(document.createTextNode(" fecha para férias de 9 a 24 de agosto. Última encomenda: sábado, 8."));
  } else {
    msg.appendChild(document.createTextNode(" está de férias. Reabrimos terça-feira, 25 de agosto."));
  }

  var closeBtn = document.createElement("button");
  closeBtn.className = "cls-close";
  closeBtn.setAttribute("aria-label", "Fechar aviso");
  closeBtn.setAttribute("title", "Fechar");
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  var l1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  l1.setAttribute("d", "M18 6L6 18");
  var l2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  l2.setAttribute("d", "M6 6l12 12");
  svg.appendChild(l1);
  svg.appendChild(l2);
  closeBtn.appendChild(svg);

  closeBtn.addEventListener("click", function () {
    sessionStorage.setItem(DISMISS_KEY, state);
    banner.classList.add("cls-hiding");
    setTimeout(function () { banner.remove(); }, 350);
  });

  inner.appendChild(icon);
  inner.appendChild(msg);
  inner.appendChild(closeBtn);
  banner.appendChild(inner);

  function buildBox() {
    var inicio = document.getElementById("inicio");
    if (!inicio) return null;

    var box = document.createElement("aside");
    box.className = "cls-box";
    box.setAttribute("role", "note");
    box.setAttribute("aria-label", "Informação de férias");

    var header = document.createElement("div");
    header.className = "cls-box-header";
    var bIcon = document.createElement("div");
    bIcon.className = "cls-box-icon";
    bIcon.setAttribute("aria-hidden", "true");
    bIcon.textContent = state === "pre" ? "\u{1F334}" : "\u{1F3D6}️";
    var titleWrap = document.createElement("div");
    var title = document.createElement("h2");
    title.className = "cls-box-title";
    title.textContent = "Informação aos clientes";
    var tagline = document.createElement("p");
    tagline.className = "cls-box-tagline";
    tagline.textContent = "Um Talho do Futuro... Com a tradição do passado!";
    titleWrap.appendChild(title);
    titleWrap.appendChild(tagline);
    header.appendChild(bIcon);
    header.appendChild(titleWrap);

    var intro = document.createElement("p");
    intro.className = "cls-box-intro";
    intro.appendChild(document.createTextNode("O "));
    var introName = document.createElement("strong");
    introName.textContent = "Talho Os Plácidos";
    intro.appendChild(introName);
    if (state === "pre") {
      intro.appendChild(document.createTextNode(" vai fazer uma pausa de Verão. Ficamos assim:"));
    } else {
      intro.appendChild(document.createTextNode(" está de "));
      var introClosed = document.createElement("strong");
      introClosed.textContent = "férias";
      intro.appendChild(introClosed);
      intro.appendChild(document.createTextNode(". Ficamos assim:"));
    }

    var list = document.createElement("ul");
    list.className = "cls-box-list";
    DATES.forEach(function (item) {
      var li = document.createElement("li");
      var s = document.createElement("strong");
      s.textContent = item.d;
      li.appendChild(s);
      li.appendChild(document.createTextNode(" - " + item.t));
      list.appendChild(li);
    });

    var outro = document.createElement("p");
    outro.className = "cls-box-outro";
    outro.textContent = state === "pre"
      ? "Aproveita para fazer a tua encomenda antes da pausa. Até já!"
      : "Voltamos com tudo a 25 de agosto. Obrigado pela compreensão!";

    box.appendChild(header);
    box.appendChild(intro);
    box.appendChild(list);
    box.appendChild(outro);
    return box;
  }

  setTimeout(function () {
    document.body.appendChild(banner);
    var box = buildBox();
    if (box) {
      var inicio = document.getElementById("inicio");
      if (inicio && inicio.parentNode) {
        inicio.parentNode.insertBefore(box, inicio.nextSibling);
      }
    }
  }, 400);
})();
