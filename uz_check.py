import urllib.request, re, json
# check uz question page patterns
candidates = [
    'https://pddtest.uz/uz/voprosy/obschie-polozheniya/1-dlya-kakih-tseliy-primenyaetsya-dorozhnaya-razmetka-na-foto/',
    'https://pddtest.uz/uz/savollar/obschie-polozheniya/1-dlya-kakih-tseliy-primenyaetsya-dorozhnaya-razmetka-na-foto/',
    'https://pddtest.uz/uz/savollar/',
    'https://pddtest.uz/uz/voprosy/',
    'https://pddtest.uz/uz/test/',
]
for url in candidates:
    try:
        req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        r=urllib.request.urlopen(req, timeout=20)
        html=r.read().decode('utf-8','ignore')
        print('OK', url[:90], 'len', len(html))
        # find links
        links=re.findall(r'href=\"([^\"]*(?:savol|vopros)[^\"]*)\"', html, re.I)
        print('  links', list(dict.fromkeys(links))[:8])
    except Exception as e:
        print('ERR', url[:90], e)
