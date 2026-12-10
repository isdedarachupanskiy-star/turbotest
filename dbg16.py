s=open('app.js','r',encoding='utf-8').read()
# find all "modeExam:" assignments (not the t() call)
import re
hits=[]
for i,line in enumerate(s.split('\n'),1):
    if "modeExam:" in line and "t(" not in line:
        hits.append((i, line.strip()[:100]))
print('count', len(hits))
for h in hits: print(h)
