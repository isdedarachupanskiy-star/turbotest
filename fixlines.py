import re
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Replace broken lines directly by regex per line
def fix_block(s, lang_marker, passed, failed, timeup):
    # find the line containing lang_marker context is tricky; instead replace the specific broken patterns
    return s

# Just do targeted replacements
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
    if old in s:
        s=s.replace(old,new)
        print('fixed')
    else:
        print('MISS', old[:50])

open(p,'w',encoding='utf-8').write(s)
print('saved')
