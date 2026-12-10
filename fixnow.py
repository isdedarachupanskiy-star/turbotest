import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
repls = [
    ("examPassedNote:(w)=>Ошибок: . Допустимо не больше .,",
     "examPassedNote:(w)=>Ошибок: . Допустимо не больше .,"),
    ("examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,",
     "examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,"),
    ("timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,",
     "timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"),
    ("examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,",
     "examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,"),
    ("examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,",
     "examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,"),
    ("timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,",
     "timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"),
    ("examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,",
     "examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,"),
    ("examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,",
     "examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,"),
    ("timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,",
     "timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,"),
]
for old,new in repls:
    print(old[:30], old in s)
    if old in s:
        s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('saved')
