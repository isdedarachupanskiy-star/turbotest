s=open('app.js','r',encoding='utf-8').read()
print('count modeExam:', s.count('modeExam'))
# show all modeExam lines with context
lines=s.split('\n')
for i,l in enumerate(lines):
    if 'modeExam' in l:
        # show line num and a bit before/after
        start=max(0,i-2)
        end=min(len(lines), i+2)
        print('=== at line', i+1)
        for j in range(start,end):
            print(f'  {j+1}: {lines[j][:120]}')
