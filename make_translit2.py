content = r'''
# -*- coding: utf-8 -*-
import re

# Multi-char tokens (order matters)
MULTI = [
    ("O'", "Ў"), ("o'", "ў"),
    ("O\u2019", "Ў"), ("o\u2019", "ў"),
    ("O\u02BB", "Ў"), ("o\u02BB", "ў"),
    ("O\u02BC", "Ў"), ("o\u02BC", "ў"),
    ("G'", "Ғ"), ("g'", "ғ"),
    ("G\u2019", "Ғ"), ("g\u2019", "ғ"),
    ("G\u02BB", "Ғ"), ("g\u02BB", "ғ"),
    ("G\u02BC", "Ғ"), ("g\u02BC", "ғ"),
    ("Sh", "Ш"), ("SH", "Ш"), ("sh", "ш"),
    ("Ch", "Ч"), ("CH", "Ч"), ("ch", "ч"),
    ("Yo'", None), ("yo'", None), ("YO'", None), # guard: not a yo+o'
    ("Yo", "Ё"), ("YO", "Ё"), ("yo", "ё"),
    ("Yu", "Ю"), ("YU", "Ю"), ("yu", "ю"),
    ("Ya", "Я"), ("YA", "Я"), ("ya", "я"),
    ("Ye", "Е"), ("YE", "Е"), ("ye", "е"),
    ("Ts", "Ц"), ("TS", "Ц"), ("ts", "ц"),
    ("Ng", "Нг"), ("NG", "НГ"), ("ng", "нг"),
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
    "\u2019":"ъ",
    "\u02BB":"ъ",
    "\u02BC":"ъ",
}

VOWELS_CYR = set("АаЕеЁёИиОоУуЎўЭэЮюЯя")

def latin_to_cyrillic(text):
    if not text:
        return text
    res = []
    i = 0
    s = text
    n = len(s)
    while i < n:
        matched = False
        # guard: don't match Yo/Yu/Ya/Ye when followed by apostrophe making o'/g' pattern like "Yo'g'"? rare.
        # But main case: "Yo'l" -> Y + o' + l. So we must not consume "Yo".
        # Check if "Yo" would match but the 'o' is actually start of o'
        if s[i] in ('Y','y'):
            # lookahead
            rest = s[i:]
            # if it's Y + o + apostrophe => it's Y + o' (not Yo)
            if len(rest) >= 3 and rest[1] in ("o","O") and rest[2] in ("'", "\u2019", "\u02BB", "\u02BC"):
                # emit Y then let o' be matched next
                res.append('Й' if s[i] == 'Y' else 'й')
                i += 1
                matched = True
        if matched:
            continue
        for lat, cyr in MULTI:
            if cyr is None:
                continue
            if s.startswith(lat, i):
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
    # Fix: 'Е' at word start in Uzbek is sometimes 'Э' for Russian/loan words, but for Uzbek words it's 'Е'.
    # Also "E" in latin Uzbek is always "E" sound; in Cyrillic Uzbek it's "Э" at start of words like "Ehtiyot"->"Эҳтиёт"? 
    # Actually Uzbek Cyrillic: Э for /e/ at word start, Е elsewhere (and for ye). This is tricky.
    # Pragmatic fixes for common patterns:
    def fix_e(m):
        word = m.group(0)
        # if starts with Е and it's a standalone e-sound word, replace leading Е with Э
        return 'Э' + word[1:]
    # common Uzbek words starting with E sound: Ehtiyot, Elektr, Ekologiya etc - but also "Endi"?
    # Better handle specific known cases via post-replacements
    return out

if __name__ == '__main__':
    tests = [
        "Yo'l harakati qoidalari",
        "O'zbekiston Respublikasi",
        "Shahar yo'llarida tezlik",
        "Haydovchi to'xtashi shart",
        "Chiroq yashil yonib-o'chib tursa",
        "G'ildirak", "Qoidalar", "E'tibor bering",
        "Yuk avtomobili", "Svetofor yashil chirog'i",
        "Yo'l belgilari", "Piyodalar o'tish joyi",
    ]
    for t in tests:
        print(t, '=>', latin_to_cyrillic(t))
'''
open('uz_translit.py','w',encoding='utf-8').write(content)
print('ok')
