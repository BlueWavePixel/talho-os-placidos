/**
 * Banner de Encerramento Abril/Maio 2026 - Talho Os Plácidos
 * Mostra barra no topo em todas as páginas + caixa destacada na homepage.
 * Troca automática após 25/04 e remove-se após 02/05 (Europe/Lisbon).
 */
(function () {
  var DISMISS_KEY = "placidos_closure_2026_dismissed";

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
    var v2Start = new Date(2026, 3, 26, 0, 0, 0);
    var endAll = new Date(2026, 4, 3, 0, 0, 0);
    if (now >= endAll) return null;
    if (now >= v2Start) return "v2";
    return "v1";
  }

  var state = getState();
  if (!state) return;
  if (sessionStorage.getItem(DISMISS_KEY) === state) return;

  var DATES_V1 = [
    { d: "Sábado, 25 de abril", t: "Encerramento do Mercado Municipal (Dia da Liberdade)" },
    { d: "Sexta, 1 de maio", t: "Encerramento do Mercado Municipal (Dia do Trabalhador)" },
    { d: "Sábado, 2 de maio", t: "Encerramento do Talho Os Plácidos (Dia de descanso)" }
  ];
  var DATES_V2 = [
    { d: "Sexta, 1 de maio", t: "Encerramento do Mercado Municipal (Dia do Trabalhador)" },
    { d: "Sábado, 2 de maio", t: "Encerramento do Talho Os Plácidos (Dia de descanso)" }
  ];
  var dates = state === "v1" ? DATES_V1 : DATES_V2;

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
  banner.setAttribute("aria-label", "Aviso de encerramento");

  var inner = document.createElement("div");
  inner.className = "cls-inner";

  var icon = document.createElement("span");
  icon.className = "cls-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "\u26A0\uFE0F";

  var msg = document.createElement("p");
  msg.className = "cls-msg";
  var topText = state === "v1"
    ? "Encerrado a 25 de abril, 1 e 2 de maio"
    : "Encerrado a 1 e 2 de maio";
  msg.appendChild(document.createTextNode("O "));
  var strong = document.createElement("strong");
  strong.textContent = "Talho Os Plácidos";
  msg.appendChild(strong);
  msg.appendChild(document.createTextNode(" estará " + topText + "."));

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
    box.setAttribute("aria-label", "Informação de encerramento");

    var header = document.createElement("div");
    header.className = "cls-box-header";
    var bIcon = document.createElement("div");
    bIcon.className = "cls-box-icon";
    bIcon.setAttribute("aria-hidden", "true");
    bIcon.textContent = "\u26A0\uFE0F";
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
    intro.appendChild(document.createTextNode(" estará "));
    var introClosed = document.createElement("strong");
    introClosed.textContent = "encerrado";
    intro.appendChild(introClosed);
    intro.appendChild(document.createTextNode(" nos seguintes dias:"));

    var list = document.createElement("ul");
    list.className = "cls-box-list";
    dates.forEach(function (item) {
      var li = document.createElement("li");
      var s = document.createElement("strong");
      s.textContent = item.d;
      li.appendChild(s);
      li.appendChild(document.createTextNode(" - " + item.t));
      list.appendChild(li);
    });

    var outro = document.createElement("p");
    outro.className = "cls-box-outro";
    outro.textContent = "Obrigado pela compreensão. Contamos consigo no regresso!";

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
