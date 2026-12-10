import urllib.request, re, json
url='https://pddtest.uz/uz/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# look for data-q in any tag
m = re.findall(r'data-q[^=]*=\"?(\d+)\"?', html)
print(m[:10])
# look for class q-card
idx = html.find('q-card')
print('q-card idx', idx)
if idx!=-1:
    print(html[idx:idx+800])
