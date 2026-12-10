# confirm the broken string is actually there
s=open('app.js','r',encoding='utf-8').read()
bad = "modeExam:Экзамен · 20 вопросов ·  минут,"
print(bad in s)
# confirm good template is NOT there
good = "modeExam:Экзамен · 20 вопросов ·  минут,"
print(good in s)
