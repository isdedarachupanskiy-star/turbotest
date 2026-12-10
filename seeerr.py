p='app.js'
lines=open(p,'r',encoding='utf-8').read().split('\n')
for i in range(1008,1022):
    print(f'{i+1}: {lines[i]}')
print('---')
for i in range(1176,1190):
    print(f'{i+1}: {lines[i]}')
