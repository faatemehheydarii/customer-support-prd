// Store widget loader (EP-11, PRD-05e). Usage on the store's site:
// <script src="https://customersupport.liara.run/widget.js" data-key="WIDGET_KEY" defer></script>
(function () {
  var s = document.currentScript;
  var key = s && s.getAttribute("data-key");
  if (!key) return;
  var origin = new URL(s.src).origin;
  var open = false;
  var btn = document.createElement("button");
  btn.type = "button";
  btn.setAttribute("aria-label", "گفت‌وگو با دستیار فروشگاه");
  btn.textContent = "سؤالی دارید؟";
  btn.style.cssText = "position:fixed;bottom:20px;left:20px;z-index:2147483000;border:0;border-radius:999px;padding:12px 18px;font:600 15px Vazirmatn,Tahoma,sans-serif;color:#fff;background:#0f766e;box-shadow:0 6px 20px rgba(0,0,0,.2);cursor:pointer";
  var frame = document.createElement("iframe");
  frame.title = "دستیار فروشگاه";
  frame.src = origin + "/widget?key=" + encodeURIComponent(key);
  frame.style.cssText = "position:fixed;bottom:80px;left:20px;z-index:2147483000;width:400px;height:640px;max-width:calc(100vw - 24px);max-height:calc(100vh - 100px);border:1px solid #e5e7eb;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);background:#fff;display:none";
  function resize() {
    if (window.innerWidth < 640) frame.style.cssText += ";inset:0;width:100vw;height:100vh;max-width:none;max-height:none;border-radius:0;bottom:0;left:0";
  }
  function show(v) {
    open = v;
    frame.style.display = open ? "block" : "none";
    btn.textContent = open ? "بستن" : "سؤالی دارید؟";
    if (open) resize();
    // On a phone the panel is full screen and has its own close button; hide the floating one (UX-13).
    btn.style.display = open && window.innerWidth < 640 ? "none" : "block";
  }
  window.addEventListener("message", function (e) {
    if (e.origin === origin && e.data && e.data.type === "storeAssistant:close") show(false);
  });
  btn.onclick = function () { show(!open); };
  // A store page can open the widget with a first question (PRD-05e §5e.1: «درباره همین محصول بپرسید»).
  window.storeAssistant = {
    open: function (q) {
      if (q) frame.src = origin + "/widget?key=" + encodeURIComponent(key) + "&q=" + encodeURIComponent(String(q).slice(0, 300));
      show(true);
    },
  };
  document.body.appendChild(frame);
  document.body.appendChild(btn);
})();
