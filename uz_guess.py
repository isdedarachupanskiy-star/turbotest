import urllib.request, re, json
# check if any uz question pages exist by trying to guess slug from ru page
# fetch ru page to get slug
ru='https://pddtest.uz/voprosy/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/'
# try uz variants
for base in ['https://pddtest.uz/uz/voprosy/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/',
             'https://pddtest.uz/uz-cyrl/voprosy/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/',
             'https://pddtest.uz/uz/questions/preduprezhdayuschie-znaki/28-etot-znak-preduprezhdaet-o-priblizhenii-k-perekrestku-na/',
             ]:
    try:
        req=urllib.request.Request(base, headers={'User-Agent':'Mozilla/5.0'})
        r=urllib.request.urlopen(req, timeout=20)
        html=r.read().decode('utf-8','ignore')
        print('OK', base[:80], len(html))
    except Exception as e:
        print('ERR', e)
