import urllib.request, re, json
# Maybe the site uses same question IDs in a JS bundle? check main page scripts
url='https://pddtest.uz/uz/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
scripts=re.findall(r'<script[^>]+src=\"([^\"]+)\"', html)
print(scripts)
# inline scripts with data
for m in re.finditer(r'<script(?![^>]+src=)[^>]*>(.*?)</script>', html, re.S|re.I):
    s=m.group(1).strip()
    if len(s) > 100 and ('savol' in s.lower() or 'question' in s.lower() or 'correct' in s.lower()):
        print('INLINE', len(s), s[:300])
