p='app.js'
s=open(p,'r',encoding='utf-8').read()
# ticketsMeta still broken because it contains  and  in bad form? look
for i,line in enumerate(s.split('\n'),1):
    if 'ticketsMeta' in line and '=>' in line:
        print(i, repr(line))
