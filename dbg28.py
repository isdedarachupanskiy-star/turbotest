p='app.js'
s=open(p,'r',encoding='utf-8').read()
# Check what's actually on the broken line
lines=s.split('\n')
# line 79 (1-based)
print(repr(lines[78]))
# the replacement I tried
old = "      modeExam:Экзамен · 20 вопросов ·  минут,"
print(old == lines[78])
print(repr(old))
