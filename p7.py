import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# include uz_cyrl in search
old = """      results = QUESTIONS.filter(qq => {
        const hay = ((qq.text || '') + ' ' + (qq.text_uz || '')).toLowerCase();
        return hay.includes(q);
      });"""
new = """      results = QUESTIONS.filter(qq => {
        const hay = ((qq.text || '') + ' ' + (qq.text_uz || '') + ' ' + (qq.text_uz_cyrl || '')).toLowerCase();
        return hay.includes(q);
      });"""
if old in s:
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
else:
    print('miss')
