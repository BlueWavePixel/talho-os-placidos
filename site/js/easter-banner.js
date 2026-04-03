/**
 * Banner de Páscoa 2026 — Talho Os Plácidos
 * Auto-remove após 5 de abril de 2026 à meia-noite (Europe/Lisbon)
 */
(function () {
  var DISMISS_KEY = "placidos_easter_2026_dismissed";

  // Verificar se já passou a Páscoa (6 de abril 2026, 00:00 Europe/Lisbon)
  function isPastEaster() {
    try {
      var now = new Date();
      var lisbonStr = now.toLocaleString("en-US", { timeZone: "Europe/Lisbon" });
      var lisbonNow = new Date(lisbonStr);
      // Deadline: 6 de abril de 2026, 00:00 (= fim do dia 5 de abril)
      var deadline = new Date(2026, 3, 6, 0, 0, 0); // mês 3 = abril (0-indexed)
      return lisbonNow >= deadline;
    } catch (e) {
      // Fallback: comparar UTC (Lisboa = UTC+0 em horário padrão, UTC+1 em WEST)
      var nowUtc = Date.now();
      // 6 abril 2026 00:00 WEST (UTC+1) = 5 abril 2026 23:00 UTC
      var deadlineUtc = Date.UTC(2026, 3, 5, 23, 0, 0);
      return nowUtc >= deadlineUtc;
    }
  }

  // Não mostrar se já passou a Páscoa ou se o utilizador já fechou nesta sessão
  if (isPastEaster()) return;
  if (sessionStorage.getItem(DISMISS_KEY)) return;

  // Injetar estilos
  var style = document.createElement("style");
  style.textContent =
    "#easter-banner{position:fixed;top:0;left:0;right:0;z-index:10000;animation:easterSlideDown .6s ease-out}" +
    "@keyframes easterSlideDown{from{transform:translateY(-100%);opacity:0}to{transform:translateY(0);opacity:1}}" +
    "#easter-banner.easter-hiding{animation:easterSlideUp .35s ease-in forwards}" +
    "@keyframes easterSlideUp{from{transform:translateY(0);opacity:1}to{transform:translateY(-100%);opacity:0}}" +
    ".easter-inner{background:linear-gradient(135deg,rgba(26,42,58,.97) 0%,rgba(20,55,65,.97) 100%);backdrop-filter:blur(12px);border-bottom:2px solid rgba(0,229,255,.25);padding:14px 20px;display:flex;align-items:center;justify-content:center;gap:14px;box-shadow:0 4px 24px rgba(0,0,0,.35)}" +
    ".easter-msg{color:#e8e8e8;font-size:14px;line-height:1.5;text-align:center;font-family:inherit}" +
    ".easter-msg strong{color:#00E5FF}" +
    ".easter-emoji{font-size:22px;flex-shrink:0}" +
    ".easter-close{background:none;border:1px solid rgba(255,255,255,.15);border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:all .2s;padding:0;margin-left:6px}" +
    ".easter-close:hover{border-color:rgba(0,229,255,.5);background:rgba(0,229,255,.1)}" +
    ".easter-close svg{width:14px;height:14px;color:#999;transition:color .2s}" +
    ".easter-close:hover svg{color:#00E5FF}" +
    "@media(max-width:600px){.easter-inner{padding:12px 14px;gap:10px}.easter-msg{font-size:13px}.easter-emoji{font-size:18px}}";
  document.head.appendChild(style);

  // Construir banner
  var banner = document.createElement("div");
  banner.id = "easter-banner";
  banner.setAttribute("role", "banner");
  banner.setAttribute("aria-label", "Mensagem de P\u00e1scoa");

  var inner = document.createElement("div");
  inner.className = "easter-inner";

  var emojiLeft = document.createElement("span");
  emojiLeft.className = "easter-emoji";
  emojiLeft.setAttribute("aria-hidden", "true");
  emojiLeft.textContent = "\uD83D\uDC23";

  var msg = document.createElement("p");
  msg.className = "easter-msg";
  msg.appendChild(document.createTextNode("O "));
  var strong = document.createElement("strong");
  strong.textContent = "Talho Os Pl\u00e1cidos";
  msg.appendChild(strong);
  msg.appendChild(document.createTextNode(" deseja a todos os clientes e amigos uma Santa e Feliz P\u00e1scoa!"));

  var emojiRight = document.createElement("span");
  emojiRight.className = "easter-emoji";
  emojiRight.setAttribute("aria-hidden", "true");
  emojiRight.textContent = "\uD83C\uDF3C";

  var closeBtn = document.createElement("button");
  closeBtn.className = "easter-close";
  closeBtn.setAttribute("aria-label", "Fechar mensagem de P\u00e1scoa");
  closeBtn.setAttribute("title", "Fechar");
  var closeSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  closeSvg.setAttribute("viewBox", "0 0 24 24");
  closeSvg.setAttribute("fill", "none");
  closeSvg.setAttribute("stroke", "currentColor");
  closeSvg.setAttribute("stroke-width", "2");
  closeSvg.setAttribute("stroke-linecap", "round");
  closeSvg.setAttribute("stroke-linejoin", "round");
  var line1 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line1.setAttribute("d", "M18 6L6 18");
  var line2 = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line2.setAttribute("d", "M6 6l12 12");
  closeSvg.appendChild(line1);
  closeSvg.appendChild(line2);
  closeBtn.appendChild(closeSvg);

  closeBtn.addEventListener("click", function () {
    sessionStorage.setItem(DISMISS_KEY, "1");
    banner.classList.add("easter-hiding");
    setTimeout(function () { banner.remove(); }, 350);
  });

  inner.appendChild(emojiLeft);
  inner.appendChild(msg);
  inner.appendChild(emojiRight);
  inner.appendChild(closeBtn);
  banner.appendChild(inner);

  // Inserir com pequeno delay para não interferir com o carregamento
  setTimeout(function () {
    document.body.appendChild(banner);
  }, 400);
})();
