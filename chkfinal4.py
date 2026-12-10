p='app.js'
s=open(p,'r',encoding='utf-8').read()
# balance check
stack=[]; pairs={'(':')','[':']','{':'}'}
line=1
err=None
for i,c in enumerate(s):
    if c=='\n': line+=1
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

bad_markers = [
    'Ошибок: . Допустимо', "Xatolar: .  tagacha", 'Хатолар: .  тагача',
    'modeExam:Экзамен · 20', 'questionsRange:(a,b)=>Вопросы –,', "ticketN:(n)=>Билет ,",
    'modeExam:Imtihon · 20 savol ·  daqiqa,', 'modeExam:Имтиҳон · 20 савол ·  дақиқа,',
    'questionsRange:(a,b)=>Savollar –,', 'questionsRange:(a,b)=>Саволлар –,',
    "ticketN:(n)=>Bilet ,", "билетов · по  вопросов,", "har birida  ta savol,", "ҳар бирида  та савол,",
]
for b in bad_markers:
    if b in s: print('BAD:', b)

# key checks
checks = [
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
missing=[c[:60] for c in checks if c not in s]
print('missing:', missing)
print('scan done')
