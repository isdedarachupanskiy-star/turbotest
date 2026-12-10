s=open('app.js','r',encoding='utf-8').read()
good = "modeExam:Экзамен · 20 вопросов ·  минут,"
bad = "modeExam:Экзамен · 20 вопросов ·  минут,"
print('good==bad', good==bad)
print(len(good), len(bad))
# find all
import re
# manual
pos=0
while True:
    i=s.find(good, pos)
    if i==-1: break
    print('GOOD at', i)
    print(repr(s[i:i+80]))
    pos=i+1
pos=0
while True:
    i=s.find(bad, pos)
    if i==-1: break
    print('BAD at', i)
    print(repr(s[i:i+80]))
    pos=i+1
