import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

repls = [
    ("alert('В разделе «Мои ошибки» пока пусто. Ошибки появятся здесь после прохождения билетов.');", "alert(t('noErrors'));"),
    ("alert('Ошибок в этом билете нет.');", "alert(t('noErrorsSession'));"),
    ("if (!confirm('Выйти из экзамена? Прогресс этого экзамена не будет сохранён как результат.')) return;", "if (!confirm(t('exitExam'))) return;"),
    ("searchResults.innerHTML = <div class=\\\"sr-empty\\\">Ничего не найдено по запросу «».</div>;", "searchResults.innerHTML = <div class=\\\"sr-empty\\\"> «».</div>;"),
    ("      title: Билет ,", "      title: t('ticketN', ticketIndex + 1),"),
    ("      modeLabel: 'Билет',", "      modeLabel: t('modeTicket'),"),
    ("      title: 'Случайный билет',", "      title: t('modeRandom'),"),
    ("      modeLabel: 'Случайный билет',", "      modeLabel: t('modeRandom'),"),
    ("      title: 'Экзамен',", "      title: t('btnExam'),"),
    ("      modeLabel: 'Экзамен · 20 вопросов · 25 минут',", "      modeLabel: t('modeExam'),"),
    ("      title: 'Мои ошибки',", "      title: t('btnErrors'),"),
    ("      modeLabel: 'Повторение ошибок',", "      modeLabel: t('modeErrors'),"),
    ("    progressText.textContent = Вопрос  из ;", "    progressText.textContent = ${t('question')}   ;"),
    ("      progressErrors.textContent = Ошибок:  (допустимо );", "      progressErrors.textContent = ${t('errorsCount')}   );"),
    ("      progressErrors.textContent = wrong > 0 ? Ошибок:  : '';", "      progressErrors.textContent = wrong > 0 ? ${t('errorsCount')}  : '';"),
    ("    nextQ.textContent = s.index === total - 1 ? 'Завершить' : 'Дальше';", "    nextQ.textContent = s.index === total - 1 ? t('finish') : t('next');"),
    ("      b.title = Вопрос ;", "      b.title = ${t('question')} ;"),
    ("    qBadge.textContent = Вопрос ;", "    qBadge.textContent = ${t('question')} ;"),
    ("      img.alt = Иллюстрация к вопросу № ;", "      img.alt = ${t('question')} № ;"),
    ("        banner.textContent = 'Правильно!';", "        banner.textContent = t('correct');"),
    ("        banner.textContent = Неправильно. Правильный ответ: .;", "        banner.textContent = ${t('incorrect')} .;"),
    ("        if (correctText) banner.textContent = Неправильно. Правильный ответ:  — ;", "        if (correctText) banner.textContent = ${t('incorrect')}  — ;"),
    ("    resultModeLabel.textContent = mode === 'exam' ? 'Результат экзамена' : (mode === 'errors' ? 'Результат повторения' : 'Результат');", "    resultModeLabel.textContent = mode === 'exam' ? t('examResult') : (mode === 'errors' ? t('repeatResult') : t('result'));"),
    ("    resultTitle.textContent = timeUp ? 'Время вышло' : (mode === 'exam' ? 'Экзамен завершён' : 'Билет завершён');", "    resultTitle.textContent = timeUp ? t('timeUp') : (mode === 'exam' ? t('examDone') : t('ticketDone'));"),
    ("        verdict = 'Экзамен сдан';", "        verdict = t('examPassed');"),
    ("        note = Ошибок: . Допустимо не больше .;", "        note = t('examPassedNote', wrong);"),
    ("        verdict = 'Экзамен не сдан';", "        verdict = t('examFailed');"),
    ("        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = Время закончилось. Правильных:  из .;", "        if (timeUp && wrong <= EXAM_MAX_ERRORS) note = t('timeUpNote', correct, total);"),
    ("        else note = Ошибок: . Для сдачи нужно не больше  ошибок.;", "        else note = t('examFailedNote', wrong);"),
    ("        verdict = 'Отлично! Без ошибок';", "        verdict = t('excellent');"),
    ("        note = 'Все ответы верные. Можно переходить к следующему билету.';", "        note = t('excellentNote');"),
    ("        verdict = 'Хороший результат';", "        verdict = t('good');"),
    ("        note = 'Есть ошибки — повторите их, чтобы закрепить.';", "        note = t('goodNote');"),
    ("        verdict = 'Нужно повторить';", "        verdict = t('bad');"),
    ("        note = 'Разберите ошибки и попробуйте пройти билет ещё раз.';", "        note = t('badNote');"),
    ("""        const explHtml = expl ? <div class=\\"mistake-expl\\"><strong>Пояснение:</strong> </div> : '';""", """        const explHtml = expl ? <div class=\"mistake-expl\"><strong>:</strong> </div> : '';"""),
    ("""            <span class=\\"mistake-qnum\\">Вопрос № </span>""", """            <span class=\"mistake-qnum\"> </span>"""),
    ("""            <span class=\\"mistake-badge\\">Ошибка</span>""", """            <span class=\"mistake-badge\"></span>"""),
    ("""          <div class=\\"sr-meta\\">Билет </div>""", """          <div class=\"sr-meta\"></div>"""),
]

miss=[]
for old,new in repls:
    if old in s:
        s=s.replace(old,new)
    else:
        miss.append(old[:60])
open(p,'w',encoding='utf-8').write(s)
print('missed', len(miss))
for m in miss: print(' -',m)
