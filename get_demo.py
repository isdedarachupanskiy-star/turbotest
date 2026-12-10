import urllib.request, re, json
def get_demo(url):
    req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
    html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
    quiz=None
    for m in re.finditer(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S):
        try:
            obj=json.loads(m.group(1).strip())
            if obj.get('@type')=='Quiz':
                quiz=obj
        except: pass
    parts=quiz.get('hasPart',[]) if quiz else []
    # also parse HTML for correct
    # find cards
    cards=re.findall(r'(<article[^>]*class=\"q-card\".*?</article>)', html, re.S)
    res=[]
    for card in cards:
        m=re.search(r'<h2[^>]*>(.*?)</h2>', card, re.S)
        qtext=re.sub('<[^>]+>','',m.group(1)).strip() if m else ''
        qtext=re.sub(r'\s+',' ',qtext).replace('&#x27;',"'").replace('&quot;','"').replace('&#39;',"'")
        opts=[]; correct=None
        for i,(attrs,ot) in enumerate(re.findall(r'<button[^>]*class=\"q-opt\"([^>]*)>(.*?)</button>', card, re.S)):
            ot=re.sub('<[^>]+>','',ot).strip()
            ot=re.sub(r'\s+',' ',ot).replace('&#x27;',"'").replace('&quot;','"').replace('&#39;',"'")
            opts.append(ot)
            if 'data-correct' in attrs: correct=i+1
        img=re.search(r'<img[^>]+src=\"([^\"]+)\"', card)
        img=img.group(1) if img else ''
        res.append({'text':qtext,'options':opts,'correct':correct,'image':img})
    return res

uz = get_demo('https://pddtest.uz/uz/test/')
cy = get_demo('https://pddtest.uz/uz-cyrl/test/')
open('pddtest_uz_demo.json','w',encoding='utf-8').write(json.dumps(uz,ensure_ascii=False,indent=2))
open('pddtest_uzc_demo.json','w',encoding='utf-8').write(json.dumps(cy,ensure_ascii=False,indent=2))
print('uz',len(uz),'cy',len(cy))
for q in uz[:2]:
    print(q['text'][:100])
    print(q['options'])
    print(q['correct'])
