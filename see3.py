p='app.js'
s=open(p,'r',encoding='utf-8').read()
lines=s.split('\n')
# show lines around where const I18N starts and around 75-95
for idx,l in enumerate(lines,1):
    if 'const I18N' in l:
        print('I18N at', idx)
# show 70-100
for i in range(70,100):
    print(f'{i+1}: {lines[i]}')
