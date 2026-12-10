import sys, re
p='app.js'
s=open(p,'r',encoding='utf-8').read()

def sub(pat, rep, s, flags=0):
    s2, n = re.subn(pat, rep, s, flags=flags)
    print(pat[:40], '->', n)
    return s2

# session labels
s=sub(r"title: Билет \$\{ticketIndex \+ 1\},", "title: t('ticketN', ticketIndex + 1),", s)
s=sub(r"modeLabel: 'Билет',", "modeLabel: t('modeTicket'),", s)
s=sub(r"title: 'Случайный билет',", "title: t('modeRandom'),", s)
s=sub(r"modeLabel: 'Случайный билет',", "modeLabel: t('modeRandom'),", s)
s=sub(r"title: 'Экзамен',", "title: t('btnExam'),", s)
s=sub(r"modeLabel: 'Экзамен · 20 вопросов · 25 минут',", "modeLabel: t('modeExam'),", s)
s=sub(r"title: 'Мои ошибки',", "title: t('btnErrors'),", s)
s=sub(r"modeLabel: 'Повторение ошибок',", "modeLabel: t('modeErrors'),", s)

# progress
s=sub(r"\$\('progressText'\)\.textContent = Вопрос \$\{s\.index \+ 1\} из \$\{total\};",
      "progressText.textContent = ${t('question')}   ;", s)
s=sub(r"\$\('progressErrors'\)\.textContent = Ошибок: \$\{wrong\} \(допустимо \$\{EXAM_MAX_ERRORS\}\);",
      "progressErrors.textContent = ${t('errorsCount')}   );", s)
s=sub(r"\$\('progressErrors'\)\.textContent = wrong > 0 \? Ошибок: \$\{wrong\} : '';",
      "progressErrors.textContent = wrong > 0 ? ${t('errorsCount')}  : '';", s)
s=sub(r"\$\('nextQ'\)\.textContent = s\.index === total - 1 \? 'Завершить' : 'Дальше';",
      "nextQ.textContent = s.index === total - 1 ? t('finish') : t('next');", s)

# result
s=sub(r"\$\('resultModeLabel'\)\.textContent = mode === 'exam' \? 'Результат экзамена' : \(mode === 'errors' \? 'Результат повторения' : 'Результат'\);",
      "resultModeLabel.textContent = mode === 'exam' ? t('examResult') : (mode === 'errors' ? t('repeatResult') : t('result'));", s)
s=sub(r"\$\('resultTitle'\)\.textContent = timeUp \? 'Время вышло' : \(mode === 'exam' \? 'Экзамен завершён' : 'Билет завершён'\);",
      "resultTitle.textContent = timeUp ? t('timeUp') : (mode === 'exam' ? t('examDone') : t('ticketDone'));", s)

s=sub(r"verdict = 'Экзамен сдан';", "verdict = t('examPassed');", s)
s=sub(r"note = Ошибок: \$\{wrong\}\. Допустимо не больше \$\{EXAM_MAX_ERRORS\}\.;", "note = t('examPassedNote', wrong);", s)
s=sub(r"verdict = 'Экзамен не сдан';", "verdict = t('examFailed');", s)
s=sub(r"if \(timeUp && wrong <= EXAM_MAX_ERRORS\) note = Время закончилось\. Правильных: \$\{correct\} из \$\{total\}\.;",
      "if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);", s)
s=sub(r"else note = Ошибок: \$\{wrong\}\. Для сдачи нужно не больше \$\{EXAM_MAX_ERRORS\} ошибок\.;",
      "else note = t('examFailedNote', wrong);", s)
s=sub(r"verdict = 'Отлично! Без ошибок';", "verdict = t('excellent');", s)
s=sub(r"note = 'Все ответы верные\. Можно переходить к следующему билету\.';", "note = t('excellentNote');", s)
s=sub(r"verdict = 'Хороший результат';", "verdict = t('good');", s)
s=sub(r"note = 'Есть ошибки — повторите их, чтобы закрепить\.';", "note = t('goodNote');", s)
s=sub(r"verdict = 'Нужно повторить';", "verdict = t('bad');", s)
s=sub(r"note = 'Разберите ошибки и попробуйте пройти билет ещё раз\.';", "note = t('badNote');", s)

open(p,'w',encoding='utf-8').write(s)
print('ok')
