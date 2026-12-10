p='app.js'
lines=open(p,'r',encoding='utf-8').read().split('\n')
for i in range(100,170):
    print(f'{i+1}: {lines[i]}')
