import re
s=open('app.js','r',encoding='utf-8').read()
# find t( calls with either quote
keys = sorted(set(re.findall(r"\bt\(\s*['\"]([^'\"]+)['\"]", s)))
print(len(keys))
for k in keys:
    print(k)
