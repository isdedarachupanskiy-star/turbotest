import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

old = """  function updateLangUI() {
    const uzBtn = langUzBtn;
    const uzAvailable = hasUzbek();
    uzBtn.disabled = !uzAvailable;
    uzBtn.title = uzAvailable ? 'Oʻzbekcha' : 'Узбекская версия недоступна в текущем наборе данных';
    if (!uzAvailable && activeLang === 'uz') {
      activeLang = 'ru';
      localStorage.setItem(LANG_KEY, activeLang);
    }
    syncLangButtons();
  }"""
if old in s:
    new = """  function updateLangUI() {
    const uzBtn = langUzBtn;
    const uzCyrlBtn = langUzCyrlBtn;
    const uzAvailable = hasUzbek();
    const uzCyrlAvailable = hasUzbekCyrl();
    if (uzBtn) { uzBtn.disabled = !uzAvailable; uzBtn.title = uzAvailable ? "O'zbekcha (lotin)" : 'Uzbek version unavailable'; }
    if (uzCyrlBtn) { uzCyrlBtn.disabled = !uzCyrlAvailable; uzCyrlBtn.title = uzCyrlAvailable ? 'Ўзбекча (кирилл)' : 'Uzbek Cyrillic unavailable'; }
    if (!uzAvailable && activeLang === 'uz') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    if (!uzCyrlAvailable && activeLang === 'uz_cyrl') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    syncLangButtons();
  }"""
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('patched')
else:
    # debug
    idx=s.find('function updateLangUI')
    print('not found, idx', idx)
    print(s[idx:idx+200])
