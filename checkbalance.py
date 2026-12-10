# rough JS balance check
s=open('app.js','r',encoding='utf-8').read()
stack=[]
pairs={'(':')','[':']','{':'}'}
line=1
for i,c in enumerate(s):
    if c=='\n': line+=1
    if c in pairs: stack.append((c,i,line))
    elif c in pairs.values():
        if not stack:
            print('extra close', c, 'at line', line)
            break
        o,_,ol=stack.pop()
        if pairs[o]!=c:
            print('mismatch', o, 'opened line', ol, 'got', c, 'at line', line)
            break
else:
    print('unbalanced', len(stack))
    if stack:
        print('last open', stack[-1])
# also check for broken I18N markers
bad = ['Ошибок: . Допустимо', "Xatolar: .  tagacha", 'Хатолар: .  тагача', 'modeExam:Экзамен · 20', 'questionsRange:(a,b)=>Вопросы –,', 'ticketN:(n)=>Билет ,']
for b in bad:
    if b in s: print('BAD FOUND:', b)
print('bad scan done')
