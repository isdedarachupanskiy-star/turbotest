s=open('app.js','r',encoding='utf-8').read()
needle = "modeExam:Экзамен · 20 вопросов ·  минут"
print(needle in s)
needle2 = "modeExam:Экзамен · 20 вопросов ·  минут,"
print(needle2 in s)
