s=open('app.js','r',encoding='utf-8').read()
# show lines 75-100
lines=s.split('\n')
for i in range(74,100):
    print(f'{i+1}: {lines[i]}')
