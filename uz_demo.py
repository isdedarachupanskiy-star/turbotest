import urllib.request, re, json
# check uz test page content - does it contain 10 questions like RU demo?
url='https://pddtest.uz/uz/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# count question cards
cards = re.findall(r'data-q=\"(\d+)\"', html)
print('cards', cards)
# extract first question
opts = re.findall(r'<button[^>]*class=\"q-opt\"([^>]*)>(.*?)</button>', html, re.S)
print('opts total', len(opts))
# get json-ld
for m in re.finditer(r'<script type=\"application/ld\+json\">(.*?)</script>', html, re.S):
    try:
        obj=json.loads(m.group(1).strip())
        if obj.get('@type')=='Quiz':
            print('Quiz name:', obj.get('name','')[:100])
            parts=obj.get('hasPart',[])
            print('parts', len(parts))
            if parts:
                print(json.dumps(parts[0], ensure_ascii=False)[:500])
    except: pass
# check for any link to more questions
links=re.findall(r'href=\"([^\"]+)\"', html)
more=[l for l in links if '/uz/' in l and ('vopros' in l or 'savol' in l or 'ticket' in l or 'bilet' in l)]
print('more links', list(dict.fromkeys(more))[:20])
