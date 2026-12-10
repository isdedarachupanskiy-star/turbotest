import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Fix remaining bad lines by direct line replacements
lines=s.split('\n')
out=[]
for line in lines:
    l=line.rstrip('\r')
    if "examPassedNote:(w)=>Ошибок: . Допустимо не больше ." in l:
        out.append("      examPassed:'Экзамен сдан', examFailed:'Экзамен не сдан', examPassedNote:(w)=>Ошибок: . Допустимо не больше .,")
    elif "examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.," in l:
        out.append("      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,")
    elif "timeUpNote:(c,t)=>Время закончилось. Правильных:  из .," in l:
        out.append("      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,")
    elif "modeExam:Экзамен · 20 вопросов · 25 минут, modeErrors:" in l:
        out.append("      modeTicket:'Билет', modeRandom:'Случайный билет', modeExam:Экзамен · 20 вопросов ·  минут, modeErrors:'Повторение ошибок',")
    elif "questionsRange:(a,b)=>Вопросы –, ticketsMeta:(t,n)=> билетов · по  вопросов," in l:
        out.append("      questionsRange:(a,b)=>Вопросы –, ticketsMeta:(t,n)=>${t} билетов · по  вопросов,")
    elif "examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.," in l:
        out.append("      examPassed:'Imtihon topshirildi', examFailed:'Imtihon topshirilmadi', examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,")
    elif "examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.," in l:
        out.append("      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,")
    elif "timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .," in l:
        out.append("      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,")
    elif "modeExam:Imtihon · 20 savol · 25 daqiqa, modeErrors:" in l:
        out.append("      modeTicket:'Bilet', modeRandom:'Tasodifiy bilet', modeExam:Imtihon · 20 savol ·  daqiqa, modeErrors:'Xatolarni takrorlash',")
    elif "questionsRange:(a,b)=>Savollar –, ticketsMeta:(t,n)=> ta bilet · har birida  ta savol," in l:
        out.append("      questionsRange:(a,b)=>Savollar –, ticketsMeta:(t,n)=>${t} ta bilet · har birida  ta savol,")
    elif "examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.," in l:
        out.append("      examPassed:'Имтиҳон топширилди', examFailed:'Имтиҳон топширилмади', examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,")
    elif "examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.," in l:
        out.append("      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,")
    elif "timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .," in l:
        out.append("      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,")
    elif "modeExam:Имтиҳон · 20 савол · 25 дақиқа, modeErrors:" in l:
        out.append("      modeTicket:'Билет', modeRandom:'Тасодифий билет', modeExam:Имтиҳон · 20 савол ·  дақиқа, modeErrors:'Хатоларни такрорлаш',")
    elif "questionsRange:(a,b)=>Саволлар –, ticketsMeta:(t,n)=> та билет · ҳар бирида  та савол," in l:
        out.append("      questionsRange:(a,b)=>Саволлар –, ticketsMeta:(t,n)=>${t} та билет · ҳар бирида  та савол,")
    else:
        out.append(l)
open(p,'w',encoding='utf-8').write('\n'.join(out))
print('ok')
