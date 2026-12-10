import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# fix updateLangUI by regex-ish manual locate
start = s.find("  function updateLangUI() {")
end = s.find("  function syncLangButtons() {", start)
if start==-1 or end==-1:
    print('not found', start, end)
    sys.exit(1)
new = r"""  function updateLangUI() {
    const uzBtn = langUzBtn;
    const uzCyrlBtn = langUzCyrlBtn;
    const uzAvailable = hasUzbek();
    const uzCyrlAvailable = hasUzbekCyrl();
    if (uzBtn) { uzBtn.disabled = !uzAvailable; uzBtn.title = uzAvailable ? "O'zbekcha (lotin)" : 'Uzbek version unavailable'; }
    if (uzCyrlBtn) { uzCyrlBtn.disabled = !uzCyrlAvailable; uzCyrlBtn.title = uzCyrlAvailable ? "O'zbekcha (kirill)" : 'Uzbek Cyrillic unavailable'; }
    if (!uzAvailable && activeLang === 'uz') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    if (!uzCyrlAvailable && activeLang === 'uz_cyrl') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    syncLangButtons();
  }

"""
s = s[:start] + new + s[end:]
open(p,'w',encoding='utf-8').write(s)
print('ok')
