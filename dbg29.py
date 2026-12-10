p='app.js'
s=open(p,'r',encoding='utf-8').read()
# find bad string positions
bad = "modeExam:Экзамен · 20 вопросов ·  минут,"
pos=0
while True:
    i=s.find(bad,pos)
    if i==-1: break
    # show context
    print('FOUND at', i)
    print(repr(s[i-80:i+120]))
    pos=i+1
