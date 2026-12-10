import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# Use line-based replacements around known structures
lines=s.split('\n')
out=[]
i=0
while i < len(lines):
    line=lines[i]
    # startTicket
    if 'title: Билет ,' in line:
        out.append("      title: t('ticketN', ticketIndex + 1),"); i+=1; continue
    if line.strip().startswith("modeLabel: 'Билет',"):
        out.append("      modeLabel: t('modeTicket'),"); i+=1; continue
    if "title: 'Случайный билет'," in line:
        out.append("      title: t('modeRandom'),"); i+=1; continue
    if "modeLabel: 'Случайный билет'," in line:
        out.append("      modeLabel: t('modeRandom'),"); i+=1; continue
    if "title: 'Экзамен'," in line and 'btnExam' not in line:
        out.append("      title: t('btnExam'),"); i+=1; continue
    if "modeLabel: 'Экзамен" in line:
        out.append("      modeLabel: t('modeExam'),"); i+=1; continue
    if "title: 'Мои ошибки'," in line:
        out.append("      title: t('btnErrors'),"); i+=1; continue
    if "modeLabel: 'Повторение ошибок'," in line:
        out.append("      modeLabel: t('modeErrors'),"); i+=1; continue
    # progress lines - detect by variable names
    if "progressText.textContent = Вопрос" in line or ("progressText" in line and "Вопрос" in line and "из" in line):
        out.append("    progressText.textContent = ${t('question')}   ;"); i+=1; continue
    if "progressErrors.textContent = Ошибок" in line and 'EXAM_MAX_ERRORS' in line:
        out.append("      progressErrors.textContent = ${t('errorsCount')}   );"); i+=1; continue
    if "progressErrors" in line and "wrong > 0" in line and "Ошибок" in line:
        out.append("      progressErrors.textContent = wrong > 0 ? ${t('errorsCount')}  : '';"); i+=1; continue
    # verdict/notes
    if "verdict = 'Экзамен сдан';" in line:
        out.append("        verdict = t('examPassed');"); i+=1; continue
    if "verdict = 'Экзамен не сдан';" in line:
        out.append("        verdict = t('examFailed');"); i+=1; continue
    if "verdict = 'Отлично! Без ошибок';" in line:
        out.append("        verdict = t('excellent');"); i+=1; continue
    if "verdict = 'Хороший результат';" in line:
        out.append("        verdict = t('good');"); i+=1; continue
    if "verdict = 'Нужно повторить';" in line:
        out.append("        verdict = t('bad');"); i+=1; continue
    if line.strip().startswith("note = Ошибок: . Допустимо"):
        out.append("        note = t('examPassedNote', wrong);"); i+=1; continue
    if "note = Время закончилось." in line:
        out.append("        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);"); i+=1; continue
    if line.strip().startswith("else note = Ошибок: . Для сдачи"):
        out.append("        else note = t('examFailedNote', wrong);"); i+=1; continue
    if "note = 'Все ответы верные." in line:
        out.append("        note = t('excellentNote');"); i+=1; continue
    if "note = 'Есть ошибки" in line:
        out.append("        note = t('goodNote');"); i+=1; continue
    if "note = 'Разберите ошибки и попробуйте пройти билет" in line:
        out.append("        note = t('badNote');"); i+=1; continue
    out.append(line); i+=1

open(p,'w',encoding='utf-8').write('\n'.join(out))
print('ok')
