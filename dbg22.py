s=open('app.js','r',encoding='utf-8').read()
print('const I18N = {' , s.count('const I18N = {'))
# find positions
pos=0
while True:
    i=s.find('const I18N = {', pos)
    if i==-1: break
    print('at', i)
    pos=i+1
# also function t
pos=0
while True:
    i=s.find("function t(key, ...args){", pos)
    if i==-1: break
    print('t at', i)
    pos=i+1
