s=open('app.js','r',encoding='utf-8').read()
good = "modeExam:Экзамен · 20 вопросов ·  минут,"
bad = "modeExam:Экзамен · 20 вопросов ·  минут,"
print('good pos', s.find(good))
print('bad pos', s.find(bad))
# show context around good
i=s.find(good)
print('GOOD CTX:')
print(repr(s[i-60:i+120]))
# show context around bad
j=s.find(bad)
print('BAD CTX:')
print(repr(s[j-60:j+120]))
