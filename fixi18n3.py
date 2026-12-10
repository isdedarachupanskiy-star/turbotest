import re, sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

matches=list(re.finditer(r"examPassedNote:\(w\)=>[^\n]+\n\s+examFailedNote:\(w\)=>[^\n]+\n\s+timeUpNote:\(c,t\)=>[^\n]+", s))
print('matches', len(matches))
# replace from end to start
for m in reversed(matches):
    block=s[m.start():m.end()]
    if 'Ошибок' in block:
        rep = """examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"""
    elif 'Xatolar' in block:
        rep = """examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"""
    else:
        rep = """examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,
      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,
      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,"""
    s=s[:m.start()]+rep+s[m.end():]

open(p,'w',encoding='utf-8').write(s)
print('saved')
