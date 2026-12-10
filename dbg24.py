s=open('app.js','r',encoding='utf-8').read()
good = "modeExam:Экзамен · 20 вопросов ·  минут,"
print(good in s)
print(s.find(good))
# maybe it's elsewhere
idx = s.find(good)
if idx != -1:
    print(repr(s[idx:idx+80]))
