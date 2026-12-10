p='app.js'
lines=open(p,'r',encoding='utf-8').read().split('\n')
for i,l in enumerate(lines):
    if l.strip().startswith('ticketsMeta:(t,n)=>') and 'билетов' in l and '' not in l:
        lines[i] = "      ticketsMeta:(t,n)=>${t} билетов · по  вопросов,"
        print('fixed ru', i+1)
    if l.strip().startswith('ticketsMeta:(t,n)=>') and 'har birida' in l and '' not in l:
        lines[i] = "      ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,"
        print('fixed uz', i+1)
    if l.strip().startswith('ticketsMeta:(t,n)=>') and 'ҳар бирида' in l and '' not in l:
        lines[i] = "      ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,"
        print('fixed cyrl', i+1)
open(p,'w',encoding='utf-8').write('\n'.join(lines))
print('saved')
