import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

repls = [
    ("""      title: Билет ,""", """      title: t('ticketN', ticketIndex + 1),"""),
    ("""      modeLabel: 'Билет',""", """      modeLabel: t('modeTicket'),"""),
    ("""      title: 'Случайный билет',""", """      title: t('modeRandom'),"""),
    ("""      modeLabel: 'Случайный билет',""", """      modeLabel: t('modeRandom'),"""),
    ("""      title: 'Экзамен',""", """      title: t('btnExam'),"""),
    ("""      modeLabel: 'Экзамен · 20 вопросов · 25 минут',""", """      modeLabel: t('modeExam'),"""),
    ("""      title: 'Мои ошибки',""", """      title: t('btnErrors'),"""),
    ("""      modeLabel: 'Повторение ошибок',""", """      modeLabel: t('modeErrors'),"""),
    ("""    progressText.textContent = Вопрос  из ;""", """    progressText.textContent = ${t('question')}   ;"""),
    ("""      progressErrors.textContent = Ошибок:  (допустимо );""", """      progressErrors.textContent = ${t('errorsCount')}   );"""),
    ("""      progressErrors.textContent = wrong > 0 ? Ошибок:  : '';""", """      progressErrors.textContent = wrong > 0 ? ${t('errorsCount')}  : '';"""),
    ("""    nextQ.textContent = s.index === total - 1 ? 'Завершить' : 'Дальше';""", """    nextQ.textContent = s.index === total - 1 ? t('finish') : t('next');"""),
    ("""    resultModeLabel.textContent = mode === 'exam' ? 'Результат экзамена' : (mode === 'errors' ? 'Результат повторения' : 'Результат');""", """    resultModeLabel.textContent = mode === 'exam' ? t('examResult') : (mode === 'errors' ? t('repeatResult') : t('result'));"""),
    ("""    resultTitle.textContent = timeUp ? 'Время вышло' : (mode === 'exam' ? 'Экзамен завершён' : 'Билет завершён');""", """    resultTitle.textContent = timeUp ? t('timeUp') : (mode === 'exam' ? t('examDone') : t('ticketDone'));"""),
    ("""        verdict = 'Экзамен сдан';""", """        verdict = t('examPassed');"""),
    ("""        note = Ошибок: . Допустимо не больше .;""", """        note = t('examPassedNote', wrong);"""),
    ("""        verdict = 'Экзамен не сдан';""", """        verdict = t('examFailed');"""),
    ("""        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = Время закончилось. Правильных:  из .;""", """        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);"""),
    ("""        else note = Ошибок: . Для сдачи нужно не больше  ошибок.;""", """        else note = t('examFailedNote', wrong);"""),
    ("""        verdict = 'Отлично! Без ошибок';""", """        verdict = t('excellent');"""),
    ("""        note = 'Все ответы верные. Можно переходить к следующему билету.';""", """        note = t('excellentNote');"""),
    ("""        verdict = 'Хороший результат';""", """        verdict = t('good');"""),
    ("""        note = 'Есть ошибки — повторите их, чтобы закрепить.';""", """        note = t('goodNote');"""),
    ("""        verdict = 'Нужно повторить';""", """        verdict = t('bad');"""),
    ("""        note = 'Разберите ошибки и попробуйте пройти билет ещё раз.';""", """        note = t('badNote');"""),
]
miss=[]
for old,new in repls:
    if old in s: s=s.replace(old,new)
    else: miss.append(old[:60])
open(p,'w',encoding='utf-8').write(s)
print('missed', len(miss))
for m in miss: print(' -',m)
