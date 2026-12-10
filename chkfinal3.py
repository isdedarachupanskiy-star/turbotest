p='app.js'
s=open(p,'r',encoding='utf-8').read()
bad_markers = [
    'Ошибок: . Допустимо', "Xatolar: .  tagacha", 'Хатолар: .  тагача',
    'modeExam:Экзамен · 20', 'questionsRange:(a,b)=>Вопросы –,', "ticketN:(n)=>Билет ,",
    'modeExam:Imtihon · 20 savol ·  daqiqa,', 'modeExam:Имтиҳон · 20 савол ·  дақиқа,',
    'questionsRange:(a,b)=>Savollar –,', 'questionsRange:(a,b)=>Саволлар –,',
    "ticketN:(n)=>Bilet ,", "билетов · по  вопросов,", "har birida  ta savol,", "ҳар бирида  та савол,",
]
for b in bad_markers:
    if b in s: print('BAD:', b)

# balance check
stack=[]; pairs={'(':')','[':']','{':'}'}
line=1
for i,c in enumerate(s):
    if c=='\n': line+=1
    if c in pairs: stack.append((c,i,line))
    elif c in pairs.values():
        if not stack:
            print('extra close', c, 'at line', line); break
        o,_,ol=stack.pop()
        if pairs[o]!=c:
            print('mismatch', o, 'opened line', ol, 'got', c, 'at line', line); break
else:
    print('unbalanced', len(stack))

# verify key strings present
checks = [
    "modeExam:Экзамен · 20 вопросов ·  минут,",
    "modeExam:Imtihon · 20 savol ·  daqiqa,",
    "modeExam:Имтиҳон · 20 савол ·  дақиқа,",
    "examPassedNote:(w)=>Ошибок: . Допустимо не больше .,",
    "examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,",
    "examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,",
    "ticketN:(n)=>Билет ,",
    "ticketN:(n)=>Bilet ,",
]
for c in checks:
    print(('OK' if c in s else 'MISS'), c[:55])
