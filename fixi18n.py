import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Fix RU
s=s.replace(
"""      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,""",
"""      examPassedNote:(w)=>Ошибок: . Допустимо не больше .,
      examFailedNote:(w)=>Ошибок: . Для сдачи нужно не больше  ошибок.,
      timeUpNote:(c,t)=>Время закончилось. Правильных:  из .,"""
)

# Fix UZ
old_uz = """      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"""
new_uz = """      examPassedNote:(w)=>Xatolar: .  tagacha xatoga ruxsat beriladi.,
      examFailedNote:(w)=>Xatolar: . O'tish uchun xatolar  tadan oshmasligi kerak.,
      timeUpNote:(c,t)=>Vaqt tugadi. To'g'ri javoblar:  / .,"""
if old_uz in s:
    s=s.replace(old_uz,new_uz)
    print('uz fixed')
else:
    print('uz not found')

# Fix UZ-CYRL (may be garbled in file) - locate by key
import re
m = re.search(r"examPassedNote:\(w\)=>[^\n]+\n\s+examFailedNote:\(w\)=>[^\n]+\n\s+timeUpNote:\(c,t\)=>[^\n]+", s)
# this will match first (RU) now fixed? no we already replaced RU
# find remaining occurrences
matches=list(re.finditer(r"examPassedNote:\(w\)=>[^\n]+\n\s+examFailedNote:\(w\)=>[^\n]+\n\s+timeUpNote:\(c,t\)=>[^\n]+", s))
print('remaining matches', len(matches))
for m in matches:
    print('---')
    print(s[m.start():m.start()+120])

open(p,'w',encoding='utf-8').write(s)
print('saved')
