p='app.js'
s=open(p,'r',encoding='utf-8').read()
lines=s.split('\n')
for i in range(80,96):
    print(f'{i+1}: {lines[i]}')
