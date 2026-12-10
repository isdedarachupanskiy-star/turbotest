import urllib.request, re, json
# check sitemaps for uz
for url in ['https://pddtest.uz/sitemap.xml','https://pddtest.uz/uz/sitemap.xml','https://pddtest.uz/sitemap-main.xml']:
    try:
        req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
        xml=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
        locs=re.findall(r'<loc>([^<]+)</loc>', xml)
        uz=[l for l in locs if '/uz/' in l or '/uz-cyrl/' in l]
        print(url)
        print(' total',len(locs),'uz-related',len(uz))
        for l in uz[:10]: print(' ',l)
    except Exception as e:
        print(url,'ERR',e)
