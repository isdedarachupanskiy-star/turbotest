s=open('app.js','r',encoding='utf-8').read()
print('modeExam:Экзамен' in s)
print('examPassedNote:(w)=>Ошибок' in s)
print("  function t(key, ...args)" in s)
# find where I18N starts
print(s.find('const I18N = {'))
