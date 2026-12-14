// Store widget loader (EP-11, PRD-05e). Usage on the store's site:
// <script src="https://customersupport.liara.run/widget.js" data-key="WIDGET_KEY" defer></script>
(function () {
  var s = document.currentScript;
  var key = s && s.getAttribute("data-key");
  if (!key) return;
  var origin = new URL(s.src).origin;
  var open = false;
  var phone = function () { return window.innerWidth < 640; };
  // Launcher (Ava, Dec 12): icon + clear label, 24px from the corner; hidden while the panel is open (the panel closes from its own ✕).
  var btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", "گفت‌وگو با دستیار فروشگاه");
  btn.innerHTML = '<span aria-hidden="true" style="display:inline-flex;width:32px;height:32px;border-radius:999px;background:#c8f560;color:#1a1714;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.5-5A8 8 0 1 1 21 12Z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/></svg></span><span>از دستیار بپرسید</span>';
  btn.style.cssText = "position:fixed;bottom:24px;left:24px;z-index:2147483001;display:inline-flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:8px 20px 8px 8px;font:600 15px Estedad,Vazirmatn,Tahoma,sans-serif;color:#f7f2ea;background:#1a1714;box-shadow:0 12px 32px rgba(26,23,20,.30),0 0 0 4px rgba(247,242,234,.6);cursor:pointer;direction:rtl";
  // On a phone, a soft blurred band behind the launcher so page content does not show sharply under it.
  var veil = document.createElement("div");
  veil.setAttribute("aria-hidden", "true");
  veil.style.cssText = "position:fixed;left:0;right:0;bottom:0;height:104px;z-index:2147483000;pointer-events:none;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);-webkit-mask-image:linear-gradient(to top,#000 45%,transparent);mask-image:linear-gradient(to top,#000 45%,transparent);display:none";
  var frame = document.createElement("iframe");
  frame.title = "دستیار فروشگاه";
  frame.src = origin + "/widget?key=" + encodeURIComponent(key);
  var desk = "position:fixed;bottom:24px;left:24px;right:auto;top:auto;z-index:2147483001;width:400px;height:660px;max-width:calc(100vw - 48px);max-height:calc(100vh - 48px);border:0;border-radius:28px;overflow:hidden;box-shadow:0 24px 60px rgba(26,23,20,.28);background:#f3ede3;";
  var full = "position:fixed;inset:0;z-index:2147483001;width:100vw;height:100dvh;border:0;border-radius:0;background:#f3ede3;";
  // Teaser (Ava, Dec 14, after muchat): a small bubble beside the launcher a few seconds after the page opens.
  // One plain line plus ready questions; the store sets the context with data-teaser="product" and data-product="name".
  var product = s.getAttribute("data-product") || "";
  var onProduct = s.getAttribute("data-teaser") === "product" && product;
  var chips = onProduct
    ? [["جا می‌شه؟", "«" + product + "» توی جای من جا می‌شه؟"], ["گارانتی", "گارانتی «" + product + "» چطوره؟"], ["ارسال", "ارسال به شهر من دارید؟ چقدر طول می‌کشه؟"]]
    : [["یه وسیله برام پیدا کن", "کمکم کن انتخاب کنم"], ["پکیج با بودجه", "می‌خوام یه پکیج لوازم خانگی با بودجه‌ام بچینم"], ["سؤال دارم", ""]];
  var font = "Estedad,Vazirmatn,Tahoma,sans-serif";
  var style = document.createElement("style");
  style.textContent = "@keyframes saPulse{0%{box-shadow:0 0 0 0 rgba(200,245,96,.75)}100%{box-shadow:0 0 0 14px rgba(200,245,96,0)}}@keyframes saIn{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){.sa-anim{animation:none!important}}";
  var tease = document.createElement("div");
  tease.setAttribute("role", "dialog");
  tease.setAttribute("aria-label", "پیشنهاد دستیار فروشگاه");
  tease.className = "sa-anim";
  tease.style.cssText = "position:fixed;bottom:84px;left:24px;z-index:2147483001;width:288px;max-width:calc(100vw - 48px);direction:rtl;font:400 14px/1.8 " + font + ";color:#1a1714;display:none;animation:saIn .35s ease-out both";
  var card = '<div style="position:relative;background:#fff;border-radius:20px 20px 20px 6px;padding:14px 16px 14px 40px;box-shadow:0 12px 32px rgba(26,23,20,.18);font-weight:600;font-size:15px">' +
    (onProduct ? "سؤالی درباره‌ی این محصول دارید؟" : "چطور می‌تونم کمکتون کنم؟") +
    '<button type="button" data-x aria-label="بستن" style="position:absolute;top:10px;left:10px;width:24px;height:24px;border:0;border-radius:999px;background:#f3ede3;color:#1a1714;cursor:pointer;font:600 14px/24px ' + font + '">×</button></div>';
  var row = '<div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;margin-top:8px">';
  chips.forEach(function (c, i) {
    row += '<button type="button" data-i="' + i + '" style="border:1px solid rgba(26,23,20,.12);background:#fff;color:#1a1714;border-radius:999px;padding:6px 12px;cursor:pointer;font:500 13px ' + font + ';box-shadow:0 4px 12px rgba(26,23,20,.08)">' + c[0] + "</button>";
  });
  tease.innerHTML = card + row + "</div>";
  var dismissed = false;
  try { dismissed = sessionStorage.getItem("saTeaseClosed") === "1"; } catch (_) { /* storage blocked */ }
  var teaseOn = false;
  function closeTease() {
    teaseOn = false; dismissed = true;
    try { sessionStorage.setItem("saTeaseClosed", "1"); } catch (_) { /* storage blocked */ }
    layout();
  }
  tease.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button") : null;
    if (!t) return;
    if (t.hasAttribute("data-x")) { closeTease(); return; }
    var c = chips[Number(t.getAttribute("data-i"))];
    closeTease();
    window.storeAssistant.open(c[1]);
  });
  setTimeout(function () {
    if (dismissed || open) return;
    teaseOn = true; layout();
    btn.firstChild.style.animation = "saPulse 1.4s ease-out 2";
  }, 3000);
  function layout() {
    frame.style.cssText = (phone() ? full : desk) + "display:" + (open ? "block" : "none");
    btn.style.display = open ? "none" : "inline-flex";
    tease.style.display = teaseOn && !open ? "block" : "none";
    veil.style.display = !open && phone() ? "block" : "none";
  }
  function show(v) { open = v; layout(); if (!open) btn.focus(); }
  window.addEventListener("resize", layout);
  window.addEventListener("message", function (e) {
    if (e.origin === origin && e.data && e.data.type === "storeAssistant:close") show(false);
  });
  btn.onclick = function () { if (teaseOn) closeTease(); show(true); };
  // A store page can open the widget with a first question (PRD-05e §5e.1: «درباره همین محصول بپرسید»).
  window.storeAssistant = {
    open: function (q) {
      if (q) frame.src = origin + "/widget?key=" + encodeURIComponent(key) + "&q=" + encodeURIComponent(String(q).slice(0, 300));
      show(true);
    },
  };
  document.body.appendChild(veil);
  document.body.appendChild(frame);
  document.body.appendChild(btn);
  document.head.appendChild(style);
  document.body.appendChild(tease);
  layout();
})();
