import urllib.request, re, json
# extract 10 uz demo questions
url='https://pddtest.uz/uz/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# get json-ld quiz
quiz=None
for m in re.finditer(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S):
    try:
        obj=json.loads(m.group(1).strip())
        if obj.get('@type')=='Quiz':
            quiz=obj
    except: pass
# also parse HTML for correct answers
# each question card
cards = re.findall(r'(<article[^>]*data-q=\"(\d+)\".*?</article>)', html, re.S)
print('cards', len(cards))
# build from HTML
questions=[]
for card_html, qnum in cards:
    # question text
    m=re.search(r'<h3[^>]*>(.*?)</h3>', card_html, re.S)
    qtext=re.sub('<[^>]+>',' ', m.group(1)).strip() if m else ''
    qtext=re.sub(r'\s+',' ', qtext)
    # options
    opts=[]
    correct=None
    for i,(attrs,otext) in enumerate(re.findall(r'<button[^>]*class=\"q-opt\"([^>]*)>(.*?)</button>', card_html, re.S)):
        otext=re.sub('<[^>]+>','',otext).strip()
        otext=re.sub(r'\s+',' ', otext)
        opts.append(otext)
        if 'data-correct' in attrs:
            correct=i+1
    # image
    img=re.search(r'<img[^>]+src=\"([^\"]+)\"', card_html)
    img=img.group(1) if img else ''
    questions.append({'qnum':int(qnum),'text':qtext,'options':opts,'correct':correct,'image':img})
    print(qnum, '|', qtext[:90])
    for i,o in enumerate(opts,1):
        print(' ', '*' if i==correct else ' ', o[:90])
open('uz_demo_10.json','w',encoding='utf-8').write(json.dumps(questions, ensure_ascii=False, indent=2))
