import urllib.request, re, json
# download demo.js
for url in ['https://pddtest.uz/assets/v2/demo.js?v=1.1','https://pddtest.uz/assets/v2/landing.js?v=2.3']:
    req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
    d=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
    print(url)
    print('len',len(d))
    # look for question data
    for kw in ['questions','savol','correct','variant','options']:
        if kw.lower() in d.lower():
            print(' has',kw)
    # show start
    print(d[:400])
    print('---')
