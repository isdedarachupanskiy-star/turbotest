s=open('app.js','r',encoding='utf-8').read()
bad = ['Ошибок: . Допустимо', "Xatolar: .  tagacha", 'Хатолар: .  тагача', 
       'modeExam:Экзамен · 20', 'questionsRange:(a,b)=>Вопросы –,', 'ticketN:(n)=>Билет ,',
       'ticketsMeta:(t,n)=> билетов · по  вопросов,',
       'modeExam:Imtihon · 20 savol ·  daqiqa,',
       'modeExam:Имтиҳон · 20 савол ·  дақиқа,',
       'questionsRange:(a,b)=>Savollar –,',
       'questionsRange:(a,b)=>Саволлар –,',
       "ticketN:(n)=>Bilet ,",
       "ticketN:(n)=>Билет ,"]
for b in bad:
    if b in s: print('BAD:', b[:60])
# also check the good ones exist
good = ['modeExam:Экзамен', "ticketsMeta:(t,n)=>${t} билетов", "questionsRange:(a,b)=>Вопросы", "ticketN:(n)=>Билет "]
for g in good:
    print('GOOD?', g[:40], g in s)
