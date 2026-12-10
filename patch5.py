import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# renderHome texts
s=s.replace("ticketsMeta.textContent = ${TICKETS.length}  · по  вопросов;",
"""ticketsMeta.textContent = t('ticketsMeta', TICKETS.length, QUESTIONS_PER_TICKET);""")

# ticket card
old = """      let statusHtml = '';
      if (st.status === 'perfect') statusHtml = <span class=\\"dot\\"></span>Без ошибок;
      else if (st.status === 'errors') statusHtml = <span class=\\"dot\\"></span> из ;
      else if (st.status === 'started') statusHtml = <span class=\\"dot\\"></span>Начат (/);
      else statusHtml = <span class=\\"dot\\"></span> вопросов;

      btn.innerHTML = 
        <span class=\\"ticket-num\\">Билет </span>
        <span class=\\"ticket-range\\">Вопросы –</span>
        <span class=\\"ticket-status\\"></span>
      ;"""
# try to locate
if old not in s:
    # debug
    idx=s.find('let statusHtml')
    print('MISS', idx)
    print(repr(s[idx:idx+80]))
else:
    new = """      let statusHtml = '';
      if (st.status === 'perfect') statusHtml = <span class=\"dot\"></span>;
      else if (st.status === 'errors') statusHtml = <span class=\"dot\"></span>  ;
      else if (st.status === 'started') statusHtml = <span class=\"dot\"></span> (/);
      else statusHtml = <span class=\"dot\"></span> ;

      btn.innerHTML = 
        <span class=\"ticket-num\"></span>
        <span class=\"ticket-range\"></span>
        <span class=\"ticket-status\"></span>
      ;"""
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
