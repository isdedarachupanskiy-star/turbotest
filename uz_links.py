import urllib.request, re
# try to find a uz question page by looking at /uz/ page links
url='https://pddtest.uz/uz/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
links=re.findall(r'href=\"([^\"]+)\"', html)
links=[l for l in links if 'savol' in l.lower() or 'vopros' in l.lower() or 'question' in l.lower()]
print(list(dict.fromkeys(links))[:30])
