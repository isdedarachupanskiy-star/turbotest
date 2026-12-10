import urllib.request, re, json
# check avtotestbaza for uz data - maybe API returns questions? look at network-like endpoints in chunks
# also try testmakon uz
for url in ['https://testmakon.uz/ru/avto-test/','https://testmakon.uz/uz/avto-test/']:
    try:
        req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        html=urllib.request.urlopen(req, timeout=20).read().decode('utf-8','ignore')
        print(url, len(html))
        for kw in ['savol','question','json','api']:
            if kw in html.lower(): print(' has',kw)
    except Exception as e:
        print(url,'ERR',e)
