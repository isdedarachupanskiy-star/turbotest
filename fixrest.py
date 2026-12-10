p='app.js'
s=open(p,'r',encoding='utf-8').read()
repls = [
    ("      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,",
     "      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,"),
    ("      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,",
     "      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"),
    ("      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,",
     "      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,"),
    ("      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,",
     "      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,"),
    ("      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,",
     "      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,"),
    ("      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,",
     "      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"),
    ("      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,",
     "      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,"),
    ("      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,",
     "      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,"),
    ("      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,",
     "      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,"),
    # also modeExam lines missing backticks/values? line 40/72/104
    ("      modeExam:Экзамен · 20 вопросов · 25 минут, modeErrors:'Повторение ошибок',",
     "      modeExam:Экзамен · 20 вопросов ·  минут, modeErrors:'Повторение ошибок',"),
    ("      modeExam:Imtihon · 20 savol · 25 daqiqa, modeErrors:'Xatolarni takrorlash',",
     "      modeExam:Imtihon · 20 savol ·  daqiqa, modeErrors:'Xatolarni takrorlash',"),
    ("      modeExam:Имтиҳон · 20 савол · 25 дақиқа, modeErrors:'Хатоларни такрорлаш',",
     "      modeExam:Имтиҳон · 20 савол ·  дақиқа, modeErrors:'Хатоларни такрорлаш',"),
    # ticketN/questionsRange/ticketsMeta broken
    ("      questionsRange:(a,b)=>Вопросы –, ticketsMeta:(t,n)=> билетов · по  вопросов,",
     "      questionsRange:(a,b)=>Вопросы –, ticketsMeta:(t,n)=>${t} билетов · по  вопросов,"),
    ("      questionsRange:(a,b)=>Savollar –, ticketsMeta:(t,n)=> ta bilet · har birida  ta savol,",
     "      questionsRange:(a,b)=>Savollar –, ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,"),
    ("      questionsRange:(a,b)=>Саволлар –, ticketsMeta:(t,n)=> та билет · ҳар бирида  та савол,",
     "      questionsRange:(a,b)=>Саволлар –, ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,"),
    ("      solvedOf:'решено', errorsCount:'Ошибок:', allowed:'(допустимо', qNum:'Вопрос №', ticketN:(n)=>Билет ,",
     "      solvedOf:'решено', errorsCount:'Ошибок:', allowed:'(допустимо', qNum:'Вопрос №', ticketN:(n)=>Билет ,"),
    ("      solvedOf:'yechildi', errorsCount:'Xatolar:', allowed:'(ruxsat etiladi', qNum:'Savol №', ticketN:(n)=>Bilet ,",
     "      solvedOf:'yechildi', errorsCount:'Xatolar:', allowed:'(ruxsat etiladi', qNum:'Savol №', ticketN:(n)=>Bilet ,"),
    ("      solvedOf:'ечилди', errorsCount:'Хатолар:', allowed:'(рухсат этилади', qNum:'Савол №', ticketN:(n)=>Билет ,",
     "      solvedOf:'ечилди', errorsCount:'Хатолар:', allowed:'(рухсат этилади', qNum:'Савол №', ticketN:(n)=>Билет ,"),
]
for old,new in repls:
    if old in s:
        s=s.replace(old,new)
        print('fixed')
    else:
        print('MISS', old[:55])

open(p,'w',encoding='utf-8').write(s)
print('saved')
