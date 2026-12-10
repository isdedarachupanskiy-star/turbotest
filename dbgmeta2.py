s=open('app.js','r',encoding='utf-8').read()
# fix remaining ticketsMeta (the string in source has  etc but also broken)
# Look at actual lines
for i,line in enumerate(s.split('\n'),1):
    if 'ticketsMeta' in line and '=>' in line:
        print(i, repr(line))
