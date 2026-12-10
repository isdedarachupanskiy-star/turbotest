import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# find all modeExam occurrences
import re
for m in re.finditer(r'modeExam', s):
    start=max(0,m.start()-20)
    print('---')
    print(repr(s[start:m.start()+90]))
