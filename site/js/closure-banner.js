/**
 * Aviso das festas · Natal 2026 e Ano Novo 2027 · Talho Os Plácidos
 * Cabrito e borrego por encomenda + horário de 24/12 a 5/01 (datas alteradas a 17/12/2026):
 * aberto 24, 29, 30 e 31/12; encerrado de 25 a 28/12 e de 1 a 4/01; reabre terça, 5/01.
 * Mostra barra no topo em todas as páginas + caixa destacada na homepage.
 * Estados (Europe/Lisbon):
 *   - "natal-encomendas": até 22/12, encomendas para o Natal
 *   - "natal-horario":    23/12 e 24/12 até às 13h00
 *   - "natal-fechado":    24/12 a partir das 13h00 até 28/12
 *   - "ano-encomendas":   29/12, último dia de encomendas para o Ano Novo
 *   - "ano-horario":      30/12 e 31/12 até às 13h00
 *   - "ano-fechado":      31/12 a partir das 13h00 até 4/01
 *   - a partir de 5/01 00h00 desaparece sozinho.
 * Mesmo mecanismo dos avisos anteriores (ver git history).
 */
(function () {
  var DISMISS_KEY = "placidos_aviso_festas_2026_v2_dismissed";

  function getState(now) {
    function lisbonNow() {
      try {
        var s = new Date().toLocaleString("en-US", { timeZone: "Europe/Lisbon" });
        return new Date(s);
      } catch (e) {
        return new Date();
      }
    }
    now = now || lisbonNow();
    // [estado, fim do estado (exclusivo)]
    var fases = [
      ["natal-encomendas", new Date(2026, 11, 23, 0, 0, 0)],
      ["natal-horario", new Date(2026, 11, 24, 13, 0, 0)],
      ["natal-fechado", new Date(2026, 11, 29, 0, 0, 0)],
      ["ano-encomendas", new Date(2026, 11, 30, 0, 0, 0)],
      ["ano-horario", new Date(2026, 11, 31, 13, 0, 0)],
      ["ano-fechado", new Date(2027, 0, 5, 0, 0, 0)]
    ];
    for (var i = 0; i < fases.length; i++) {
      if (now < fases[i][1]) return fases[i][0];
    }
    return null;
  }

  var ARVORE = "\uD83C\uDF84";
  var BRINDE = "\uD83E\uDD42";
  var HORAS = "Aberto, das 07h00 às 13h00";
  var NATAL = [
    { d: "Quinta, 24 de dezembro", t: HORAS },
    { d: "Sexta, 25, a segunda, 28 de dezembro", t: "Encerrado" }
  ];
  var ANO_NOVO = [
    { d: "Terça, 29, a quinta, 31 de dezembro", t: HORAS },
    { d: "Sexta, 1, a segunda, 4 de janeiro", t: "Encerrado" },
    { d: "Terça, 5 de janeiro", t: HORAS }
  ];
  var NORMAL = "Nos restantes dias, o horário é o normal: terça a sábado, das 07h00 às 13h00.";

  var CONTENT = {
    "natal-encomendas": {
      icon: ARVORE,
      bar: " tem cabrito e borrego para o Natal. Encomendas até terça, 22. Aberto a 24 e de 29 a 31 de dezembro.",
      intro: " tem ",
      introStrong: "cabrito e borrego",
      introAfter: " para o Natal e o Ano Novo, por encomenda: até terça, 22 de dezembro, para o Natal, e até terça, 29, para o Ano Novo. Horário das festas:",
      dates: NATAL.concat(ANO_NOVO),
      outro: NORMAL,
      cta: true
    },
    "natal-horario": {
      icon: ARVORE,
      bar: " está aberto a 24 de dezembro, das 07h00 às 13h00. Encerra de 25 a 28 e reabre terça, 29.",
      intro: " está ",
      introStrong: "aberto a 24 e de 29 a 31 de dezembro",
      introAfter: ". Horário das festas:",
      dates: NATAL.concat(ANO_NOVO),
      outro: NORMAL
    },
    "natal-fechado": {
      icon: ARVORE,
      bar: " deseja-te um Feliz Natal! Reabrimos terça, 29 de dezembro, às 07h00.",
      intro: " deseja-te um ",
      introStrong: "Feliz Natal",
      introAfter: ". Voltamos terça, 29 de dezembro, também o último dia para encomendar cabrito e borrego para o Ano Novo. Horário:",
      dates: NATAL.slice(1).concat(ANO_NOVO),
      outro: NORMAL,
      cta: true
    },
    "ano-encomendas": {
      icon: BRINDE,
      bar: " tem cabrito e borrego para o Ano Novo. Encomendas até hoje, terça, 29. Aberto até dia 31, das 07h00 às 13h00.",
      intro: " tem ",
      introStrong: "cabrito e borrego",
      introAfter: " para o Ano Novo, por encomenda até terça, 29 de dezembro. Horário:",
      dates: ANO_NOVO,
      outro: NORMAL,
      cta: true
    },
    "ano-horario": {
      icon: BRINDE,
      bar: " está aberto a 30 e 31 de dezembro, das 07h00 às 13h00. Encerra de 1 a 4 e reabre terça, 5 de janeiro.",
      intro: " está ",
      introStrong: "aberto até 31 de dezembro",
      introAfter: ". Horário:",
      dates: ANO_NOVO,
      outro: NORMAL
    },
    "ano-fechado": {
      icon: BRINDE,
      bar: " deseja-te um Feliz Ano Novo! Reabrimos terça, 5 de janeiro, às 07h00.",
      intro: " deseja-te um ",
      introStrong: "Feliz Ano Novo",
      introAfter: ". Voltamos terça, 5 de janeiro:",
      dates: ANO_NOVO.slice(1),
      outro: NORMAL
    }
  };

  var state = getState();
  var C = state ? CONTENT[state] : null;
  if (!state) return;
  if (sessionStorage.getItem(DISMISS_KEY) === state) return;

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
    ".cls-box-cta{display:inline-block;margin-top:16px;background:#8B1A1A;color:#fff;border:2px solid #FFC857;border-radius:8px;padding:11px 22px;font-size:15px;font-weight:700;text-decoration:none}" +
    ".cls-box-cta:hover,.cls-box-cta:focus-visible{background:#a82020}" +
    ".cls-box-outro{font-size:14px;line-height:1.5;margin:0;color:#c8d0d8;font-style:italic}" +
    "@media(max-width:600px){.cls-box{margin:0 16px 32px;padding:22px 20px}.cls-box-title{font-size:17px}.cls-box-intro,.cls-box-list li{font-size:14px}}";
  document.head.appendChild(style);

  var banner = document.createElement("div");
  banner.id = "closure-banner";
  banner.setAttribute("role", "banner");
  banner.setAttribute("aria-label", "Aviso aos clientes");

  var inner = document.createElement("div");
  inner.className = "cls-inner";

  var icon = document.createElement("span");
  icon.className = "cls-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = C.icon;

  var msg = document.createElement("p");
  msg.className = "cls-msg";
  msg.appendChild(document.createTextNode("O "));
  var strong = document.createElement("strong");
  strong.textContent = "Talho Os Plácidos";
  msg.appendChild(strong);
  msg.appendChild(document.createTextNode(C.bar));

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
    box.setAttribute("aria-label", "Informação aos clientes");

    var header = document.createElement("div");
    header.className = "cls-box-header";
    var bIcon = document.createElement("div");
    bIcon.className = "cls-box-icon";
    bIcon.setAttribute("aria-hidden", "true");
    bIcon.textContent = C.icon;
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
    intro.appendChild(document.createTextNode(C.intro));
    if (C.introStrong) {
      var introClosed = document.createElement("strong");
      introClosed.textContent = C.introStrong;
      intro.appendChild(introClosed);
      intro.appendChild(document.createTextNode(C.introAfter));
    }

    var list = document.createElement("ul");
    list.className = "cls-box-list";
    C.dates.forEach(function (item) {
      var li = document.createElement("li");
      var s = document.createElement("strong");
      s.textContent = item.d + ":";
      li.appendChild(s);
      li.appendChild(document.createTextNode(item.t));
      list.appendChild(li);
    });

    var outro = document.createElement("p");
    outro.className = "cls-box-outro";
    outro.textContent = C.outro;

    box.appendChild(header);
    box.appendChild(intro);
    box.appendChild(list);
    box.appendChild(outro);
    if (C.cta) {
      var cta = document.createElement("a");
      cta.className = "cls-box-cta";
      cta.href = "encomendas.html";
      cta.textContent = "Encomendar cabrito ou borrego";
      box.appendChild(cta);
    }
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
