p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Direct replacements - broken -> fixed
replacements = [
    ("      modeExam:Экзамен · 20 вопросов ·  минут,",
     "      modeExam:Экзамен · 20 вопросов ·  минут,"),
    ("      ticketN:(n)=>Билет ,",
     "      ticketN:(n)=>Билет ,"),
    ("      questionsRange:(a,b)=>Вопросы –,",
     "      questionsRange:(a,b)=>Вопросы –,"),
    ("      ticketsMeta:(t,n)=> билетов · по  вопросов,",
     "      ticketsMeta:(t,n)=>${t} билетов · по  вопросов,"),
    ("      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,",
     "      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,"),
    ("      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,",
     "      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,"),
    ("      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,",
     "      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"),
    # UZ
    ("      modeExam:Imtihon · 20 savol ·  daqiqa,",
     "      modeExam:Imtihon · 20 savol ·  daqiqa,"),
    ("      ticketN:(n)=>Bilet ,",
     "      ticketN:(n)=>Bilet ,"),
    ("      questionsRange:(a,b)=>Savollar –,",
     "      questionsRange:(a,b)=>Savollar –,"),
    ("      ticketsMeta:(t,n)=> ta bilet · har birida  ta savol,",
     "      ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,"),
    ("      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,",
     "      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,"),
    ("      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,",
     "      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,"),
    ("      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,",
     "      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"),
    # UZ CYRL
    ("      modeExam:Имтиҳон · 20 савол ·  дақиқа,",
     "      modeExam:Имтиҳон · 20 савол ·  дақиқа,"),
    ("      questionsRange:(a,b)=>Саволлар –,",
     "      questionsRange:(a,b)=>Саволлар –,"),
    ("      ticketsMeta:(t,n)=> та билет · ҳар бирида  та савол,",
     "      ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,"),
    ("      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,",
     "      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,"),
    ("      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,",
     "      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,"),
    ("      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,",
     "      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,"),
]

for old, new in replacements:
    if old in s:
        s = s.replace(old, new)
        print('OK')
    else:
        print('MISS')

# ticketN ru/uz_cyrl share same broken text - replace any remaining
if "ticketN:(n)=>Билет ," in s:
    s = s.replace("ticketN:(n)=>Билет ,", "ticketN:(n)=>Билет ,")
    print('OK ticketN Bilet')
if "ticketN:(n)=>Bilet ," in s:
    s = s.replace("ticketN:(n)=>Bilet ,", "ticketN:(n)=>Bilet ,")
    print('OK ticketN Bilet latin')

open(p,'w',encoding='utf-8').write(s)
print('saved')
