# verify what's actually in file now around modeExam
s=open('app.js','r',encoding='utf-8').read()
i=s.find('modeExam')
print(s[i:i+80])
# also check the "bad" marker
print('BAD1', 'questionsRange:(a,b)=>Вопросы –,' in s)
print('BAD2', 'ticketN:(n)=>Билет ,' in s)
