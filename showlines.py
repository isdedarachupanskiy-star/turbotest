import linecache
# show lines 20-50 and 55-75 and 88-105
p='app.js'
lines=open(p,'r',encoding='utf-8').read().split('\n')
for i in range(20, 110):
    if 20 <= i+1 <= 50 or 55 <= i+1 <= 75 or 88 <= i+1 <= 110:
        print(f'{i+1}: {lines[i]}')
