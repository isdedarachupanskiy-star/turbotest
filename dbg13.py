s=open('app.js','r',encoding='utf-8').read()
print('count I18N', s.count('const I18N = {'))
print('count function t', s.count("function t(key, ...args)"))
# show lines 75-95
lines=s.split('\n')
for i in range(74,96):
    print(f'{i+1}: {lines[i]}')
