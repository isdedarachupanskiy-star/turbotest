s=open('app.js','r',encoding='utf-8').read()
# find ticketsMeta lines
for i,line in enumerate(s.split('\n'),1):
    if 'ticketsMeta' in line:
        print(i, repr(line.strip()[:120]))
