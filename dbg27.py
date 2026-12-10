p='app.js'
s=open(p,'r',encoding='utf-8').read()
print("modeExam:Экзамен · 20 вопросов ·  минут," in s)
print("modeExam:Экзамен · 20 вопросов ·  минут," in s)
# check the actual line 79
lines=s.split('\n')
print(repr(lines[78]))
