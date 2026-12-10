import re
s=open('app.js','r',encoding='utf-8').read()
keys = sorted(set(re.findall(r"\bt\('([^']+)'\)", s)))
print(len(keys))
print(keys)
