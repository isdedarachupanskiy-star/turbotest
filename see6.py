p='app.js'
s=open(p,'r',encoding='utf-8').read()
lines=s.split('\n')
for i in range(74,92):
    print(f'{i+1}: {lines[i]}')
