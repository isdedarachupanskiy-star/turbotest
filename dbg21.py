s=open('app.js','r',encoding='utf-8').read()
good = "modeExam:Экзамен · 20 вопросов ·  минут,"
bad = "modeExam:Экзамен · 20 вопросов ·  минут,"
print('good in s', good in s)
print('bad in s', bad in s)
i=s.find("modeExam")
print(repr(s[i:i+70]))
