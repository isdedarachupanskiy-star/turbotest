import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Fix RU broken lines
s=s.replace(
"""      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,""",
"""      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,""")
s=s.replace(
"""      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,""",
"""      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,""")
s=s.replace(
"""      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,""",
"""      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,""")
s=s.replace(
"""      modeExam:Экзамен · 20 вопросов ·  минут,""",
"""      modeExam:Экзамен · 20 вопросов ·  минут,""")
s=s.replace(
"""      ticketN:(n)=>Билет ,""",
"""      ticketN:(n)=>Билет ,""")
s=s.replace(
"""      questionsRange:(a,b)=>Вопросы –,""",
"""      questionsRange:(a,b)=>Вопросы –,""")
s=s.replace(
"""      ticketsMeta:(t,n)=> билетов · по  вопросов,""",
"""      ticketsMeta:(t,n)=>${t} билетов · по  вопросов,""")

# Fix UZ broken lines
s=s.replace(
"""      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,""",
"""      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,""")
s=s.replace(
"""      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,""",
"""      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,""")
s=s.replace(
"""      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,""",
"""      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,""")
s=s.replace(
"""      modeExam:Imtihon · 20 savol ·  daqiqa,""",
"""      modeExam:Imtihon · 20 savol ·  daqiqa,""")
s=s.replace(
"""      ticketN:(n)=>Bilet ,""",
"""      ticketN:(n)=>Bilet ,""")
s=s.replace(
"""      questionsRange:(a,b)=>Savollar –,""",
"""      questionsRange:(a,b)=>Savollar –,""")
s=s.replace(
"""      ticketsMeta:(t,n)=> ta bilet · har birida  ta savol,""",
"""      ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,""")

# Fix UZ-CYRL broken lines
s=s.replace(
"""      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,""",
"""      examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,""")
s=s.replace(
"""      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,""",
"""      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,""")
s=s.replace(
"""      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,""",
"""      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,""")
s=s.replace(
"""      modeExam:Имтиҳон · 20 савол ·  дақиқа,""",
"""      modeExam:Имтиҳон · 20 савол ·  дақиқа,""")
s=s.replace(
"""      questionsRange:(a,b)=>Саволлар –,""",
"""      questionsRange:(a,b)=>Саволлар –,""")
s=s.replace(
"""      ticketsMeta:(t,n)=> та билет · ҳар бирида  та савол,""",
"""      ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,""")

open(p,'w',encoding='utf-8').write(s)
print('saved')
