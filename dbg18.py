s=open('app.js','r',encoding='utf-8').read()
# is the good string present?
print('good modeExam:', "modeExam:Экзамен · 20 вопросов ·  минут," in s)
print('bad modeExam:', "modeExam:Экзамен · 20 вопросов ·  минут," in s)
# count
print(s.count("modeExam:Экзамен"))
print(s.count("modeExam:Экзамен · 20 вопросов ·  минут,"))
# where
i=s.find("modeExam:Экзамен · 20 вопросов ·  минут,")
print('bad at', i)
i2=s.find("modeExam:Экзамен")
print('good at', i2)
