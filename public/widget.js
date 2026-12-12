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
  function layout() {
    frame.style.cssText = (phone() ? full : desk) + "display:" + (open ? "block" : "none");
    btn.style.display = open ? "none" : "inline-flex";
    veil.style.display = !open && phone() ? "block" : "none";
  }
  function show(v) { open = v; layout(); if (!open) btn.focus(); }
  window.addEventListener("resize", layout);
  window.addEventListener("message", function (e) {
    if (e.origin === origin && e.data && e.data.type === "storeAssistant:close") show(false);
  });
  btn.onclick = function () { show(true); };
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
  layout();
})();
