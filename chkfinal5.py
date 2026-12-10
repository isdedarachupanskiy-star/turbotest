p='app.js'
s=open(p,'r',encoding='utf-8').read()
bad_markers = [
    'Ошибок: . Допустимо', "Xatolar: .  tagacha", 'Хатолар: .  тагача',
    'modeExam:Экзамен · 20', 'modeExam:Imtihon · 20 savol ·  daqiqa,', 'modeExam:Имтиҳон · 20 савол ·  дақиқа,',
    'questionsRange:(a,b)=>Вопросы –,', "ticketN:(n)=>Билет ,",
    'questionsRange:(a,b)=>Savollar –,', 'questionsRange:(a,b)=>Саволлар –,',
    "ticketN:(n)=>Bilet ,", "билетов · по  вопросов,", "har birida  ta savol,", "ҳар бирида  та савол,",
]
for b in bad_markers:
    if b in s: print('BAD:', b)

# balance check ignoring strings roughly (simple char count can be misled by template literals)
stack=[]; pairs={'(':')','[':']','{':'}'}
line=1
err=None
in_str=None
escape=False
in_tpl=False
for i,c in enumerate(s):
    if c=='\n': line+=1
    if escape:
        escape=False; continue
    if c=='\\':
        escape=True; continue
    if in_tpl:
        if c=='': in_tpl=False
        continue
    if in_str:
        if c==in_str: in_str=None
        continue
    if c=='': in_tpl=True; continue
    if c in ('"', "'"):
        in_str=c; continue
    if c in pairs: stack.append((c,i,line))
    elif c in pairs.values():
        if not stack:
            err=('extra close', c, 'at line', line); break
        o,_,ol=stack.pop()
        if pairs[o]!=c:
            err=('mismatch', o, 'opened line', ol, 'got', c, 'at line', line); break
if err: print(err)
else:
    print('unbalanced', len(stack))

# check good strings present
good = [
    "modeExam:Экзамен · 20 вопросов ·  минут,",
    "modeExam:Imtihon · 20 savol ·  daqiqa,",
    "modeExam:Имтиҳон · 20 савол ·  дақиқа,",
    "examPassedNote:(w)=>Ошибок: . Допустимо не больше .,",
    "examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,",
    "timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,",
    "examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,",
    "examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,",
    "ticketN:(n)=>Билет ,",
    "ticketN:(n)=>Bilet ,",
    "questionsRange:(a,b)=>Вопросы –,",
    "questionsRange:(a,b)=>Savollar –,",
    "questionsRange:(a,b)=>Саволлар –,",
    "ticketsMeta:(t,n)=>${t} билетов · по  вопросов,",
    "ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,",
    "ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,",
]
for g in good:
    if g not in s: print('MISSING GOOD:', g[:60])
print('ok')
