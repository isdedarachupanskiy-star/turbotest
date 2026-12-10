import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

repls = [
    ("      ticketsMeta:(t,n)=> билетов · по  вопросов,",
     "      ticketsMeta:(t,n)=>${t} билетов · по  вопросов,"),
    ("      ticketsMeta:(t,n)=> ta bilet · har birida  ta savol,",
     "      ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,"),
    ("      ticketsMeta:(t,n)=> та билет · ҳар бирида  та савол,",
     "      ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,"),
]
for old,new in repls:
    print(old[:40], old in s)
    if old in s:
        s=s.replace(old,new)

open(p,'w',encoding='utf-8').write(s)
print('saved')
