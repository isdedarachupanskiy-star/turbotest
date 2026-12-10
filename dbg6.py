s=open('app.js','r',encoding='utf-8').read()
print(s.count('const I18N = {'))
# find positions
import re
for m in re.finditer('const I18N = \{', s):
    print('pos', m.start())
