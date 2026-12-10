# check if applyI18n was actually written correctly
s=open('app.js','r',encoding='utf-8').read()
idx=s.find('function applyI18n')
print(idx)
print(s[idx:idx+120])
