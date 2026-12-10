import urllib.request, re, json
# uz-cyrl demo
url='https://pddtest.uz/uz-cyrl/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# parse quiz
quiz=None
for m in re.finditer(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S):
    try:
        obj=json.loads(m.group(1).strip())
        if obj.get('@type')=='Quiz':
            quiz=obj
    except: pass
if quiz:
    parts=quiz.get('hasPart',[])
    print('parts',len(parts))
    print(json.dumps(parts[0], ensure_ascii=False)[:400])
