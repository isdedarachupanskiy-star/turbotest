import re, sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# activeLang default
s=s.replace("let activeLang = localStorage.getItem(LANG_KEY) || 'ru';",
"""let activeLang = localStorage.getItem(LANG_KEY) || 'ru';
  if (!['ru','uz','uz_cyrl'].includes(activeLang)) activeLang = 'ru';""")

# hasUzbek: now true if uz fields exist
old="""  function hasUzbek() {
    return QUESTIONS.some(q => q.text_uz && Array.isArray(q.options_uz) && q.options_uz.length);
  }"""
new="""  function hasUzbek() {
    return QUESTIONS.some(q => q.text_uz && Array.isArray(q.options_uz) && q.options_uz.length);
  }
  function hasUzbekCyrl() {
    return QUESTIONS.some(q => q.text_uz_cyrl && Array.isArray(q.options_uz_cyrl) && q.options_uz_cyrl.length);
  }"""
if old not in s:
    print('MISS hasUzbek')
else:
    s=s.replace(old,new)

# updateLangUI
old="""  function updateLangUI() {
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
new="""  function updateLangUI() {
    const uzBtn = langUzBtn;
    const uzCyrlBtn = langUzCyrlBtn;
    const uzAvailable = hasUzbek();
    const uzCyrlAvailable = hasUzbekCyrl();
    uzBtn.disabled = !uzAvailable;
    uzBtn.title = uzAvailable ? \"O'zbekcha (lotin)\" : 'Uzbek version unavailable';
    if (uzCyrlBtn) {
      uzCyrlBtn.disabled = !uzCyrlAvailable;
      uzCyrlBtn.title = uzCyrlAvailable ? 'Ўзбекча (кирилл)' : 'Uzbek Cyrillic unavailable';
    }
    if (!uzAvailable && activeLang === 'uz') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    if (!uzCyrlAvailable && activeLang === 'uz_cyrl') { activeLang = 'ru'; localStorage.setItem(LANG_KEY, activeLang); }
    syncLangButtons();
  }"""
if old not in s:
    print('MISS updateLangUI')
else:
    s=s.replace(old,new)

# getQuestionText/Options/Explanation
old="""  function getQuestionText(q) {
    if (activeLang === 'uz' && q.text_uz) return q.text_uz;
    return q.text || '';
  }
  function getQuestionOptions(q) {
    if (activeLang === 'uz' && Array.isArray(q.options_uz) && q.options_uz.length === (q.options || []).length) return q.options_uz;
    return q.options || [];
  }
  function getQuestionExplanation(q) {
    if (activeLang === 'uz' && q.explanation_uz) return q.explanation_uz;
    return q.explanation || '';
  }"""
new="""  function getQuestionText(q) {
    if (activeLang === 'uz' && q.text_uz) return q.text_uz;
    if (activeLang === 'uz_cyrl' && q.text_uz_cyrl) return q.text_uz_cyrl;
    return q.text || '';
  }
  function getQuestionOptions(q) {
    if (activeLang === 'uz' && Array.isArray(q.options_uz) && q.options_uz.length === (q.options || []).length) return q.options_uz;
    if (activeLang === 'uz_cyrl' && Array.isArray(q.options_uz_cyrl) && q.options_uz_cyrl.length === (q.options || []).length) return q.options_uz_cyrl;
    return q.options || [];
  }
  function getQuestionExplanation(q) {
    if (activeLang === 'uz' && q.explanation_uz) return q.explanation_uz;
    if (activeLang === 'uz_cyrl' && q.explanation_uz_cyrl) return q.explanation_uz_cyrl;
    return q.explanation || '';
  }"""
if old not in s:
    print('MISS getters')
else:
    s=s.replace(old,new)

open(p,'w',encoding='utf-8').write(s)
print('ok')
