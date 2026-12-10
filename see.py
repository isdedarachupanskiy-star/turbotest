p='app.js'
s=open(p,'r',encoding='utf-8').read()
# show around 40-50
lines=s.split('\n')
for i in range(38,52):
    print(f'{i+1}: {lines[i]}')
