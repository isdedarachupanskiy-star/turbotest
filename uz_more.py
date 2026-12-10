import urllib.request, re
# try possible uz ticket pages
for url in [
    'https://pddtest.uz/uz/bilet/1/',
    'https://pddtest.uz/uz/bilet-1/',
    'https://pddtest.uz/uz/ticket/1/',
    'https://pddtest.uz/uz/demo/',
    'https://pddtest.uz/uz/test/1/',
    'https://pddtest.uz/uz/vopros/1/',
    'https://pddtest.uz/uz/savol/1/',
]:
    try:
        req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        r=urllib.request.urlopen(req, timeout=15)
        html=r.read().decode('utf-8','ignore')
        print('OK', url, len(html))
    except Exception as e:
        print('ERR', url, e)
