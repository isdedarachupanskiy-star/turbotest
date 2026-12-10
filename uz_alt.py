import urllib.request, re, json
# try fetching a question page and see if it has uz content when requested with uz cookie/lang? 
# or try alternate url patterns
# Also try the actual slug pattern from uz perspective - maybe same slug works under /uz/ path? we saw 404.
# Try sitemap-voprosy but with uz prefix? no.
# Try fetching ru page and see if it contains uz text hidden
url='https://pddtest.uz/voprosy/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/'
req=urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0', 'Accept-Language':'uz'})
html=urllib.request.urlopen(req, timeout=30).read().decode('utf-8','ignore')
# look for uzbek text
print('has siz:', ' siz' in html.lower())
print('has yo\'l:', "yo'l" in html.lower() or 'yol' in html.lower())
# look for lang switch links
links=re.findall(r'href=\"([^\"]+)\"[^>]*>([^<]*(?:UZ|O\'z|Lat|Kir)[^<]*)', html)
for h,t in links[:10]: print(h,'=>',t.strip())
