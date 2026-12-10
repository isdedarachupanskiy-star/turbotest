# The replacement didn't take effect because the script wrote to file but maybe I ran wrong one? check actual content
s=open('app.js','r',encoding='utf-8').read()
print(s.find('modeExam:Экзамен · 20 вопросов ·  минут'))
print(s.find("questionsRange:(a,b)=>Вопросы –"))
