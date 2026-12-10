# Uzbek transliteration (Latin -> Cyrillic) based on standard Uzbek mapping
# We'll implement in python file for reuse.
content = r'''
# -*- coding: utf-8 -*-
import re

# Multi-char tokens first
MULTI = [
    ("O'", "Ў"), ("o'", "ў"),
    ("O’", "Ў"), ("o’", "ў"),
    ("Oʻ", "Ў"), ("oʻ", "ў"),
    ("O‘", "Ў"), ("o‘", "ў"),
    ("G'", "Ғ"), ("g'", "ғ"),
    ("G’", "Ғ"), ("g’", "ғ"),
    ("Gʻ", "Ғ"), ("gʻ", "ғ"),
    ("G‘", "Ғ"), ("g‘", "ғ"),
    ("Sh", "Ш"), ("sh", "ш"),
    ("Ch", "Ч"), ("ch", "ч"),
    ("Ng", "Нг"), ("ng", "нг"),
    ("Yo", "Ё"), ("yo", "ё"),
    ("Yu", "Ю"), ("yu", "ю"),
    ("Ya", "Я"), ("ya", "я"),
    ("Ye", "Е"), ("ye", "е"),
    ("Ts", "Ц"), ("ts", "ц"),
]

SINGLE = {
    "A":"А","a":"а",
    "B":"Б","b":"б",
    "D":"Д","d":"д",
    "E":"Е","e":"е",
    "F":"Ф","f":"ф",
    "G":"Г","g":"г",
    "H":"Ҳ","h":"ҳ",
    "I":"И","i":"и",
    "J":"Ж","j":"ж",
    "K":"К","k":"к",
    "L":"Л","l":"л",
    "M":"М","m":"м",
    "N":"Н","n":"н",
    "O":"О","o":"о",
    "P":"П","p":"п",
    "Q":"Қ","q":"қ",
    "R":"Р","r":"р",
    "S":"С","s":"с",
    "T":"Т","t":"т",
    "U":"У","u":"у",
    "V":"В","v":"в",
    "X":"Х","x":"х",
    "Y":"Й","y":"й",
    "Z":"З","z":"з",
    "'":"ъ",
    "’":"ъ",
    "ʻ":"ъ",
    "‘":"ъ",
}

def latin_to_cyrillic(text):
    if not text:
        return text
    # handle E/e at start of word or after vowel -> Э/э in some cases? 
    # Standard Uzbek: in Cyrillic 'E' is used for 'Ye' sound at start/after vowel, but latin uses 'E' for both.
    # We'll use a pragmatic approach.
    res = []
    i = 0
    s = text
    n = len(s)
    while i < n:
        matched = False
        # handle apostrophe-like after O/G specially already in MULTI
        for lat, cyr in MULTI:
            if s.startswith(lat, i):
                # special case Ng: after n+g could be 'ng' digraph; but also 'ng' in 'singil' etc.
                res.append(cyr)
                i += len(lat)
                matched = True
                break
        if matched:
            continue
        ch = s[i]
        if ch in SINGLE:
            res.append(SINGLE[ch])
        else:
            res.append(ch)
        i += 1
    out = ''.join(res)
    # fix common cases: 'Ц' appears rarely; keep as is
    return out

if __name__ == '__main__':
    tests = [
        "Yo'l harakati qoidalari",
        "O'zbekiston Respublikasi",
        "Shahar yo'llarida tezlik",
        "Haydovchi to'xtashi shart",
        "Chiroq yashil yonib-o'chib tursa",
        "G'ildirak", "Qoidalar", "E'tibor bering",
    ]
    for t in tests:
        print(t, '=>', latin_to_cyrillic(t))
'''
open('uz_translit.py','w',encoding='utf-8').write(content)
print('ok')
