import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# fix sr-meta and alt
s=s.replace('            <div class="sr-meta">����� </div>',
            '            <div class="sr-meta"></div>')
# fix title dot
s=s.replace("      b.title = ����� ;", "      b.title = ${t('question')} ;")
s=s.replace("    qBadge.textContent = ����� ;", "    qBadge.textContent = ${t('question')} ;")
s=s.replace("    qNumber.textContent = q.number ? �  : '';", "    qNumber.textContent = q.number ? №  : '';")
s=s.replace("      img.alt = ��������� � ������ � ;",
            "      img.alt = ${t('question')} № ;")
# fix banners
s=s.replace("        banner.textContent = ���ࠢ��쭮. �ࠢ���� �⢥�: .;",
            "        banner.textContent = ${t('incorrect')} .;")
s=s.replace("        if (correctText) banner.textContent = ���ࠢ��쭮. �ࠢ���� �⢥�:  - ;",
            "        if (correctText) banner.textContent = ${t('incorrect')}  — ;")
# fix mistakes
s=s.replace("""        const explHtml = expl ? <div class="mistake-expl"><strong>���᭥���:</strong> </div> : '';""",
            """        const explHtml = expl ? <div class="mistake-expl"><strong>:</strong> </div> : '';""")
s=s.replace("""            <span class="mistake-qnum">����� � </span>""",
            """            <span class="mistake-qnum"> </span>""")
s=s.replace("""            <span class="mistake-badge">�訡��</span>""",
            """            <span class="mistake-badge"></span>""")
# image alt in mistakes
s=s.replace("""        const imgHtml = imgSrc ? <img class="mistake-img" src="" alt="��������� � ������ " loading="lazy" onerror="this.style.display='none'"> : '';""",
            """        const imgHtml = imgSrc ? <img class="mistake-img" src="" alt=" " loading="lazy" onerror="this.style.display='none'"> : '';""")
open(p,'w',encoding='utf-8').write(s)
print('ok')
