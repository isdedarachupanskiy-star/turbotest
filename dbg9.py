s=open('app.js','r',encoding='utf-8').read()
# show around pos 2964
i=s.find('modeExam:Экзамен')
print(i)
print(s[i-60:i+120])
