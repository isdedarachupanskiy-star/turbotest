s=open('app.js','r',encoding='utf-8').read()
# count occurrences of key markers
print(s.count("modeExam:Экзамен · 20 вопросов ·  минут,"))
print(s.count("modeExam:Экзамен · 20 вопросов ·  минут,"))
# also count the ru block start
print(s.count("brandSub:'Подготовка к экзамену',"))
# find positions of modeExam bad
import re
for m in re.finditer(r"modeExam:Экзамен", s):
    print('pos', m.start(), repr(s[m.start():m.start()+60]))
