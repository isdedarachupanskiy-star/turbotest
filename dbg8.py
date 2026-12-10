s=open('app.js','r',encoding='utf-8').read()
import re
for m in re.finditer('const I18N = \{', s):
    print('pos', m.start())
# count
print('count', s.count('const I18N = {'))
