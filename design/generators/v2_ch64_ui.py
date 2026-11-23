"""v2 — CH-64: SCR-11 owner view, action order before the first admin reply (DEC-342). Canvas file patch; idempotent."""
import sys
P = (sys.argv[1] if len(sys.argv) > 1 else '/home/claude/canvas/project') + '/Conversation.dc.html'
s = open(P, encoding='utf-8').read()
CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
OLD = ('<button class="btn btn-p">درخواست تأیید از مشتری</button>\n<button class="btn btn-o">بستن — حل شد</button>\n'
       '<details class="more"><summary class="btn btn-o">بیشتر' + CHEV + '</summary><div role="menu"><button class="btn btn-o" role="menuitem" style="color:#b42318">بستن بدون تأیید</button></div></details>\n')
NEW = ('<span class="r2hint" style="align-self:center;font-size:14px;line-height:22px;color:#4f6260">قدم بعد: پاسخ را در کادر پایین بنویسید. «درخواست تأیید از مشتری» پس از نخستین پاسخ شما می‌آید.</span>\n'
       '<details class="more"><summary class="btn btn-o">بستن مکالمه…' + CHEV + '</summary><div role="menu"><button class="btn btn-o" role="menuitem">بستن — حل شد</button><button class="btn btn-o" role="menuitem" style="color:#b42318">بستن بدون تأیید</button></div></details>\n')
if 'class="r2hint"' not in s:
    assert OLD in s, 'owner R2 markup changed'
    s = s.replace(OLD, NEW, 1)
    open(P, 'w', encoding='utf-8').write(s); print('ok Conversation.dc.html')
