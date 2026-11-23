"""v2 — CH-64: one linked conversation across customer and admin (prototype only).
Customer asks for a human in Chat-Live -> the same conversation appears at the top of the admin queue ->
admin takes it over and replies -> the customer sees the reply as «پشتیبان فروشگاه» -> admin asks for
confirmation -> the customer answers. State lives in sessionStorage (one tab; cleared when the tab closes).
Also: the «ابزار پروتوتایپ» role switch on every screen, owner-view actions after the first reply (DEC-342),
reply box focus and toasts that no longer cover the reply box."""
import os, re

# ------------------------------------------------------------------ live chat (customer)
LIVE_JS = r'''/* ---- v2 (CH-64): linked conversation with the admin panel ---- */
var FK="v2flow";
function fget(){try{return JSON.parse(sessionStorage.getItem(FK)||"null")}catch(e){return null}}
function fput(f){try{sessionStorage.setItem(FK,JSON.stringify(f))}catch(e){}}
var FLOWQ=(function(){var q=location.search;try{if(!/[?&]s=/.test(q)&&parent.P&&parent.P.q!=null)q=parent.P.q}catch(e){}return new URLSearchParams(q).get("s")||"welcome"})();
var flowOn=(FLOWQ==="welcome"||FLOWQ==="resume");
function snapMsgs(){var out=[];[].forEach.call(M.children,function(n){if(!n.classList)return;
 if(n.classList.contains("grp")){var meta=n.querySelector(".meta"),mt=meta?meta.textContent:"";var who=n.classList.contains("me")?"me":(/پشتیبان فروشگاه/.test(mt)?"h":"bot");
  var tx=[].map.call(n.querySelectorAll(".bub"),function(b){return b.innerText.replace(/\n{2,}/g,"\n").trim()}).join("\n");out.push({who:who,text:tx,t:(mt.match(/[۰-۹]{1,2}:[۰-۹]{2}/)||[""])[0]})}
 else if(n.classList.contains("sys")){out.push({who:"sys",text:n.textContent.trim(),t:""})}});return out}
function fsync(extra){var F=fget()||{};var c=M.cloneNode(true);[].forEach.call(c.querySelectorAll("section.act,.typing"),function(x){x.remove()});
 F.html=c.innerHTML;F.msgs=snapMsgs();F.minute=minute;if(extra)for(var k in extra)F[k]=extra[k];fput(F);return F}
function flowStart(){var bots=snapMsgs().filter(function(m){return m.who==="bot"});var lb=bots.length>1?bots[bots.length-2].text:"";
 var reason=/به‌روز نیست|اطمینان بگویم|اطلاعات تأییدشده‌ای ندارم|نمی‌دانم/.test(lb)?"پاسخ معتبر نبود":"درخواست مشتری";
 fput({id:"۱۰۴۹",state:"S3",reason:reason,html:"",msgs:[],ask:false,askDone:false,joinShown:false});fsync()}
function askChips(){var s=act([{chips:[{t:"بله، ممنون",f:function(b){freeze(s,[b]);me("بله، ممنون");add(el('<div class="sys">گفت‌وگو بسته شد</div>'));phase="bot";banner(null);hb("on");fsync({state:"closed",ask:false,askDone:true})}},
 {t:"نه، هنوز نه",f:function(b){freeze(s,[b]);me("نه، هنوز نه");fsync({ask:false,askDone:true})}}]}])}
function frestore(){var F=fget();if(!F||F.state==="closed"||!F.html)return false;M.innerHTML=F.html;if(F.minute)minute=F.minute;
 phase=F.state==="S3"?"queued":"human";hb("hide");banner(F.state==="S3"?"s3":"s4");
 if(F.state==="S4"&&!F.joinShown){add(el(SN.join));F.joinShown=true;fput(F)}
 var shown=M.querySelectorAll(".grp.them .who-h").length,hs=(F.msgs||[]).filter(function(m){return m.who==="h"});
 hs.slice(shown).forEach(function(m){minute++;grp([m.text],"h")});
 if(F.ask&&!F.askDone)askChips();
 fsync();M.scrollTop=M.scrollHeight;return true}
'''

def live_patch(L):
    L = L.replace('/* ---- intents ---- */', LIVE_JS + '/* ---- intents ---- */', 1)
    # registration: in linked mode no simulated agent; the admin joins from the panel
    old = 'grp(["درخواستتان ثبت شد. یکی از همکاران پشتیبانی همین‌جا پاسخ می‌دهد."]);phase="queued";hb("hide");banner("s3");\n  if(!FAST)setTimeout(join,6000)'
    assert old in L, 'register()'
    L = L.replace(old, 'grp(["درخواستتان ثبت شد. یکی از همکاران پشتیبانی همین‌جا پاسخ می‌دهد."]);phase="queued";hb("hide");banner("s3");\n  if(flowOn){flowStart()}else if(!FAST)setTimeout(join,6000)', 1)
    # customer messages while waiting for / talking to a human go to the shared conversation
    old = ' me(t);process(t)}'
    assert old in L, 'send()'
    L = L.replace(old, ' me(t);if(flowOn&&(phase==="queued"||phase==="human")){fsync();return}process(t)}', 1)
    # query: a link inside the prototype shell must win over the shell's own query
    old = 'var QS="";try{QS=(parent.P&&parent.P.q!=null)?parent.P.q:location.search}catch(e){QS=location.search}'
    assert old in L, 'QS'
    L = L.replace(old, 'var QS=location.search;try{if(!/[?&]s=/.test(QS)&&parent.P&&parent.P.q!=null)QS=parent.P.q}catch(e){}', 1)
    L = L.replace(' products:function(){', ' resume:function(){frestore()},\n products:function(){', 1)
    assert 'resume:function' in L
    return L

# ------------------------------------------------------------------ every screen: role switch + admin side of the flow
BAR_CSS = '''<style data-v2flow>
#v2bar{position:fixed;left:0;top:42%;z-index:80;display:flex;align-items:stretch;font-family:inherit;direction:rtl}
#v2bar>button{writing-mode:vertical-rl;transform:rotate(180deg);min-width:28px;padding:12px 4px;border:0;border-radius:0 10px 10px 0;background:#142624;color:#fff;font:inherit;font-size:12px;line-height:16px;cursor:pointer}
#v2bar>div{display:none;flex-direction:column;gap:6px;padding:10px;background:#142624;border-radius:0 0 10px 0;box-shadow:0 8px 24px rgba(11,59,56,.18)}
#v2bar.open>div{display:flex}
#v2bar a{display:flex;align-items:center;min-height:36px;padding:0 12px;border-radius:8px;color:#fff;text-decoration:none;font-size:13px;white-space:nowrap}
#v2bar a:hover,#v2bar a[aria-current]{background:#2d4a47}
#v2bar span{color:#99e2d6;font-size:11px;padding:0 4px}
</style>'''
FLOW_JS = r'''<script data-v2flow>
(function(){
var page=location.pathname.split("/").pop().replace(".html","");
var K="v2flow";function get(){try{return JSON.parse(sessionStorage.getItem(K)||"null")}catch(e){return null}}function put(f){try{sessionStorage.setItem(K,JSON.stringify(f))}catch(e){}}
function esc(t){var d=document.createElement("div");d.textContent=t;return d.innerHTML.replace(/\n/g,"<br>")}
function tx(el){return (el.textContent||"").replace(/\s+/g," ").trim()}
function ftime(){F=get()||F;F.minute=(F.minute||31)+1;put(F);return fa("۱۰:"+F.minute)}
function fa(x){return String(x).replace(/\d/g,function(d){return "۰۱۲۳۴۵۶۷۸۹"[d]})}
function toast(m){var t=document.getElementById("p8t");if(!t){t=document.createElement("div");t.id="p8t";t.setAttribute("role","status");document.body.appendChild(t)}t.className="toast";t.innerHTML="<span>"+m+"</span>";t.style.opacity="1";clearTimeout(toast.h);toast.h=setTimeout(function(){t.style.opacity="0"},3400)}
function later(m){try{sessionStorage.setItem("p8t",m)}catch(e){}}
var F=get(),Q=new URLSearchParams(location.search),flow=Q.get("flow")==="1"&&F&&F.state!=="closed";
var isChat=/^Chat-/.test(page);
/* role switch (prototype tool, not part of the product) */
var bar=document.createElement("nav");bar.id="v2bar";bar.setAttribute("aria-label","ابزار پروتوتایپ");
bar.setAttribute("data-live","1");bar.innerHTML='<button type="button" data-live="1" aria-expanded="false">ابزار پروتوتایپ</button><div><span>رفتن به نقش دیگر</span><a data-live="1" href="Chat-Live.html?s=resume"'+(isChat?' aria-current="page"':'')+'>نمای مشتری</a><a data-live="1" href="Main.html"'+(/^(Main|Queue|Conversation|Bots)/.test(page)?' aria-current="page"':'')+'>نمای ادمین</a><a data-live="1" href="Store-Discrepancies.html"'+(/^Store-/.test(page)?' aria-current="page"':'')+'>نمای فروشگاه</a></div>';
document.body.appendChild(bar);var bb=bar.querySelector("button");bb.addEventListener("click",function(e){e.stopPropagation();var o=bar.classList.toggle("open");bb.setAttribute("aria-expanded",o?"true":"false")});
bar.addEventListener("click",function(e){var a=e.target.closest("a");if(!a)return;e.preventDefault();e.stopImmediatePropagation();location.href=a.getAttribute("href")},true);
/* toasts on panels sit at the top, clear of the reply box */
if(!isChat){var st=document.createElement("style");st.textContent="#p8t{bottom:auto!important;top:76px!important}";document.head.appendChild(st)}
function msgHtml(m){if(m.who==="sys")return '<div style="align-self:center;font-size:12px;line-height:18px;color:#4f6260">'+esc(m.text)+'</div>';
 if(m.who==="me")return '<div class="grp me"><div class="bub tail">'+esc(m.text)+'</div><span class="meta">مشتری · '+(m.t||"")+'</span></div>';
 return '<div class="grp them"><div class="bub tail">'+esc(m.text)+'</div><span class="meta">'+(m.who==="h"?"سارا رحیمی · پشتیبان فروشگاه":"دستیار")+(m.t?" · "+m.t:"")+'</span></div>'}
function lastCustomer(){var c=(F.msgs||[]).filter(function(m){return m.who==="me"});return c.length?c[c.length-1].text:"—"}
/* queue: the tester's conversation on top, beside the sample ones */
if(page==="Main"&&F&&(F.state==="S3"||F.state==="S4")){var tb=document.querySelector("tbody"),r0=tb&&tb.querySelector("tr");if(r0){var r=r0.cloneNode(true);r.classList.add("is-new");
 var b=r.querySelector(".badge");b.className="badge "+(F.state==="S3"?"s3":"s4");b.textContent=F.state==="S3"?"نیازمند رسیدگی":"در حال رسیدگی";
 var c=r.querySelector(".cause");if(c)c.textContent=F.reason;var a=r.querySelector("td a");a.textContent=lastCustomer();a.setAttribute("href",(F.state==="S3"?"Conversation-Queue":"Conversation")+".html?flow=1");
 var id=a.nextElementSibling;if(id)id.textContent="#"+F.id+" · گفت‌وگوی شما";var w=r.querySelector(".wait");if(w)w.lastChild.textContent="همین حالا";
 var ow=r.querySelectorAll("td")[3];if(ow)ow.innerHTML=F.state==="S4"?'<span style="font-size:14px">سارا (شما)</span>':'<span class="own0" title="بدون مسئول">—</span>';
 r.style.cursor="pointer";r.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();location.href=a.getAttribute("href")},true);tb.insertBefore(r,r0)}}
/* conversation views: show the tester's conversation */
function fillConversation(){var h=document.querySelector('section[aria-label="تاریخچه گفت‌وگو"]>div');if(!h)return;
 h.innerHTML=(F.msgs||[]).map(msgHtml).join("");h.scrollTop=h.scrollHeight;
 document.querySelectorAll("main span").forEach(function(s){if(/^#[۰-۹]+$/.test(tx(s)))s.textContent="#"+F.id;if(/^علت:/.test(tx(s)))s.textContent="علت: "+F.reason});
 var as=document.querySelector('aside[aria-label="خلاصه درخواست"]');if(as){as.querySelectorAll("dl>div").forEach(function(d){var dt=tx(d.querySelector("dt")||d);if(/آخرین درخواست مشتری/.test(dt))d.querySelector("dd").textContent="«"+lastCustomer()+"»";else if(/علت/.test(dt))d.querySelector("dd").textContent=F.reason;else d.style.display="none"});
  [].forEach.call(as.querySelectorAll("span,small,p"),function(x){if(/^خلاصه خودکار/.test(tx(x))){var blk=x.parentNode;blk.innerHTML='<span style="color:#4f6260">خلاصه ساخته نشد — برای جزئیات، تاریخچه را ببینید.</span>'}});
  [].forEach.call(as.querySelectorAll("a"),function(x){if(/اصلاح موجودی/.test(tx(x)))x.style.display="none"})}}
if(flow&&(page==="Conversation-Queue"||page==="Conversation"))fillConversation();
if(flow&&page==="Conversation-Queue"){document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||tx(b)!=="تحویل می‌گیرم")return;e.preventDefault();e.stopImmediatePropagation();
 var tt=ftime();F.state="S4";F.msgs.push({who:"sys",text:"سارا رحیمی گفت‌وگو را تحویل گرفت · "+tt,t:""});put(F);location.href="Conversation.html?flow=1"},true)}
/* owner view: reply first; after the first reply, ask the customer to confirm (DEC-342) */
if(page==="Conversation"){var ta=document.getElementById("reply"),bar2=document.querySelector(".r2hint")&&document.querySelector(".r2hint").parentNode;
 if(ta)setTimeout(function(){ta.focus()},300);
 function showConfirm(){if(!bar2||bar2.querySelector("[data-confirm]"))return;var hint=bar2.querySelector(".r2hint");if(hint)hint.remove();
  var cb=document.createElement("button");cb.className="btn btn-p";cb.dataset.confirm="1";cb.dataset.live="1";cb.textContent="درخواست تأیید از مشتری";bar2.insertBefore(cb,bar2.firstChild);
  cb.addEventListener("click",function(e){e.preventDefault();e.stopImmediatePropagation();var h=document.querySelector('section[aria-label="تاریخچه گفت‌وگو"]>div');
   var tq=flow?ftime():"همین حالا";if(flow){F=get();F.ask=true;F.askDone=false;F.msgs.push({who:"h",text:"مشکلتان حل شد؟",t:tq});put(F)}
   if(h){h.insertAdjacentHTML("beforeend",msgHtml({who:"h",text:"مشکلتان حل شد؟",t:tq}));h.scrollTop=h.scrollHeight}
   cb.disabled=true;cb.textContent="منتظر پاسخ مشتری";toast("درخواست تأیید برای مشتری فرستاده شد. پاسخ مشتری در همین گفت‌وگو می‌آید.")})}
 if(flow&&(F.msgs||[]).some(function(m){return m.who==="h"}))showConfirm();
 document.addEventListener("click",function(e){var b=e.target.closest("button");if(!b||tx(b)!=="ارسال"||!ta)return;var v=ta.value.trim();if(!v)return;
  if(flow){var tv=ftime();F=get();F.msgs.push({who:"h",text:v,t:tv});put(F)}
  setTimeout(function(){showConfirm();toast(flow?"پاسخ فرستاده شد. مشتری آن را در همین گفت‌وگو با برچسب «پشتیبان فروشگاه» می‌بیند.":"پاسخ فرستاده شد.")},0)},true)}
})();
</script>'''

def inject(ps):
    n = 0
    for f in sorted(os.listdir(ps)):
        if not f.endswith('.html'): continue
        p = os.path.join(ps, f); s = open(p, encoding='utf-8').read()
        if 'data-v2flow' in s: continue
        s = s.replace('</head>', BAR_CSS + '\n</head>', 1)
        i = s.rindex('</body>'); s = s[:i] + FLOW_JS + '\n' + s[i:]
        open(p, 'w', encoding='utf-8').write(s); n += 1
    print('v2flow injected', n)
