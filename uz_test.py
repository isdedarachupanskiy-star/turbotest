import urllib.request, re, json
# maybe questions are served from the test page as JS data?
url='https://pddtest.uz/uz/test/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# look for script src / json
scripts=re.findall(r'<script[^>]+src=\"([^\"]+)\"', html)
print(scripts[:10])
# look for inline data
for m in re.finditer(r'(var|let|const)\s+(\w+)\s*=\s*(\[|\{)', html):
    name=m.group(2)
    start=m.start()
    print('var', name, 'pos', start)
# look for question text markers
idx=html.lower().find('savol')
print('savol idx', idx)
if idx!=-1:
    print(html[max(0,idx-100):idx+400][:500])
