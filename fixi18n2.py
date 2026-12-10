import sys, re
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Replace all 3 bad blocks by unique context: use ru/uz/uz_cyrl markers
repls = [
    ("""      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,""",
     """      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"""),
    ("""      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O‘tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To‘g‘ri javoblar:  / .,""",
     """      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"""),
]
for old,new in repls:
    if old in s:
        s=s.replace(old,new)
        print('ok')
    else:
        print('miss')

# cyrl - replace by regex
pattern = r"examPassedNote:\(w\)=>Хатолар: \.  тагача хатога рухсат берилади\.,\n\s+examFailedNote:\(w\)=>Хатолар: \. Ўтиш учун хатолар  тадан ошмаслиги керак\.,\n\s+timeUpNote:\(c,t\)=>Вақт тугади\. Тўғри жавоблар:  / \.,"
m=re.search(pattern, s)
if m:
    s=s[:m.start()] + """examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,
      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,
      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,""" + s[m.end():]
    print('cyrl ok')
else:
    # fallback: find the third match
    matches=list(re.finditer(r"examPassedNote:\(w\)=>[^\n]+\n\s+examFailedNote:\(w\)=>[^\n]+\n\s+timeUpNote:\(c,t\)=>[^\n]+", s))
    print('cyrl miss, matches=', len(matches))
    if matches:
        m=matches[-1]
        s=s[:m.start()] + """examPassedNote:(w)=>Хатолар: .  тагача хатога рухсат берилади.,
      examFailedNote:(w)=>Хатолар: . Ўтиш учун хатолар  тадан ошмаслиги керак.,
      timeUpNote:(c,t)=>Вақт тугади. Тўғри жавоблар:  / .,""" + s[m.end():]
        print('cyrl replaced by index')

open(p,'w',encoding='utf-8').write(s)
