import urllib.request, re
url='https://pddtest.uz/voprosy/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# hreflang / alternates
alts=re.findall(r'<link[^>]+alternate[^>]+>', html, re.I)
for a in alts: print(a[:300])
# also any /uz/ links
links=re.findall(r'href=\"([^\"]*?/uz/[^\"]*)\"', html)
print('uz links', list(dict.fromkeys(links))[:15])
# canonical
m=re.search(r'rel=\"canonical\"[^>]*href=\"([^\"]+)\"', html)
print('canonical', m.group(1) if m else None)
