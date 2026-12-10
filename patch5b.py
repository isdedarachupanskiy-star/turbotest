import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

start=s.find("      let statusHtml = '';")
end=s.find("      btn.addEventListener('click', () => startTicket(i));")
if start==-1 or end==-1:
    print('miss', start, end); sys.exit(1)
new = r"""      let statusHtml = '';
      if (st.status === 'perfect') statusHtml = <span class="dot"></span>;
      else if (st.status === 'errors') statusHtml = <span class="dot"></span>  ;
      else if (st.status === 'started') statusHtml = <span class="dot"></span> (/);
      else statusHtml = <span class="dot"></span> ;

      btn.innerHTML = 
        <span class="ticket-num"></span>
        <span class="ticket-range"></span>
        <span class="ticket-status"></span>
      ;
"""
s=s[:start]+new+s[end:]
open(p,'w',encoding='utf-8').write(s)
print('ok')
