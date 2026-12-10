import sys
p='uz_translate.py'
s=open(p,'r',encoding='utf-8').read()

# Fix explanation: handle "Согласно п. X–Y ПДД РУз (ПКМ №172 от 12.04.2022)."
old = r'''def tr_expl(text):
    if not text: return ''
    s = text
    repls = [
        ("Согласно Прил.1 п.1 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 1-bandiga muvofiq."),
        ("Согласно Прил.1 п.2 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 2-bandiga muvofiq."),
        ("Согласно Прил.1 п.3 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 3-bandiga muvofiq."),
        ("Согласно Прил.1 п.4 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 4-bandiga muvofiq."),
        ("Согласно Прил.1 п.5 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 5-bandiga muvofiq."),
        ("Согласно Прил.1 п.6 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 6-bandiga muvofiq."),
        ("Согласно Прил.1 п.7 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 7-bandiga muvofiq."),
        ("Согласно Прил.1 п.8 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 8-bandiga muvofiq."),
        ("Согласно Прил.2 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 2-ilovasiga muvofiq."),
        ("Согласно Прил.4 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 4-ilovasiga muvofiq."),
        ("Согласно Приложению 1 (п. 2 «Знаки приоритета») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (2-band \"Ustunlik belgilari\")ga muvofiq,"),
        ("Согласно Приложению 1 (п. 7 «Знаки дополнительной информации/таблички») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (7-band \"Qo'shimcha axborot belgilari\")ga muvofiq,"),
        ("Согласно Приложению 2 (горизонтальная разметка) ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 2-ilovasiga (yotiq yo'l chiziqlari) muvofiq,"),
        ("Согласно Приложению 1 (п. 3 «Запрещающие знаки») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (3-band \"Taqiqlovchi belgilar\")ga muvofiq,"),
        ("Согласно разделу ПДД РУз о движении велосипедов и средств индивидуальной мобильности (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning velosiped va individual harakatchanlik vositalari harakati bo'limiga muvofiq,"),
        ("Согласно разделу 10 Правил дорожного движения РУз (ПКМ №172 от 12.04.2022) о скорости движения, в данной ситуации действует указанное ограничение/норма.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning harakat tezligi haqidagi 10-bo'limiga muvofiq, bu holatda ko'rsatilgan cheklov/me'yor amal qiladi."),
        ("Согласно Правилам дорожного движения РУз (ПКМ №172 от 12.04.2022), необходимо соблюдать установленную нормативную дистанцию/расстояние для данной ситуации.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ga muvofiq, bu holatda belgilangan me'yoriy masofa saqlanishi kerak."),
        ("Согласно Правилам дорожного движения РУз (ПКМ №172 от 12.04.2022, раздел о перевозке грузов/допуске ТС), в данной ситуации применяется указанная нормативная величина.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning yuk tashish/TVdan foydalanish bo'limiga muvofiq, bu holatda ko'rsatilgan me'yoriy qiymat qo'llaniladi."),
        ("ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ga muvofiq."),
    ]
    for a,b in repls: s=s.replace(a,b)
    def repl_p(m):
        pts=m.group(1).strip()
        return f"O'zR YHQ (VM 12.04.2022 y. 172-son qaror) {pts}-bandiga muvofiq."
    s=re.sub(r"Согласно п\.\s*([\d\–\-\s,]+?)\s*ПДД РУз \(ПКМ №172 от 12\.04\.2022\)\.", repl_p, s)
    if re.search(r'[А-Яа-яЁё]', s):
        s=tr(s)
    return s.strip()'''

new = r'''def tr_expl(text):
    if not text: return ''
    s = text
    # normalize dash
    s0 = s
    # specific known templates first
    repls = [
        ("Согласно Прил.1 п.1 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 1-bandiga muvofiq."),
        ("Согласно Прил.1 п.2 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 2-bandiga muvofiq."),
        ("Согласно Прил.1 п.3 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 3-bandiga muvofiq."),
        ("Согласно Прил.1 п.4 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 4-bandiga muvofiq."),
        ("Согласно Прил.1 п.5 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 5-bandiga muvofiq."),
        ("Согласно Прил.1 п.6 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 6-bandiga muvofiq."),
        ("Согласно Прил.1 п.7 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 7-bandiga muvofiq."),
        ("Согласно Прил.1 п.8 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi 8-bandiga muvofiq."),
        ("Согласно Прил.2 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 2-ilovasiga muvofiq."),
        ("Согласно Прил.4 ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 4-ilovasiga muvofiq."),
    ]
    for a,b in repls: s=s.replace(a,b)

    # generic "Согласно п. X ПДД РУз (ПКМ №172 от 12.04.2022)."
    def repl_p(m):
        pts=m.group(1).strip()
        return f"O'zR YHQ (VM 12.04.2022 y. 172-son qaror) {pts}-bandiga muvofiq."
    s=re.sub(r"Согласно\s+п\.\s*([\d\s,–\-]+?)\s*ПДД\s+РУз\s*\(ПКМ\s*№172\s*от\s*12\.04\.2022\)\.", repl_p, s)

    # remaining named templates
    repls2 = [
        ("Согласно Приложению 1 (п. 2 «Знаки приоритета») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (2-band \"Ustunlik belgilari\")ga muvofiq,"),
        ("Согласно Приложению 1 (п. 7 «Знаки дополнительной информации/таблички») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (7-band \"Qo'shimcha axborot belgilari\")ga muvofiq,"),
        ("Согласно Приложению 2 (горизонтальная разметка) ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 2-ilovasiga (yotiq yo'l chiziqlari) muvofiq,"),
        ("Согласно Приложению 1 (п. 3 «Запрещающие знаки») ПДД РУз (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror) 1-ilovasi (3-band \"Taqiqlovchi belgilar\")ga muvofiq,"),
        ("Согласно разделу ПДД РУз о движении велосипедов и средств индивидуальной мобильности (ПКМ №172 от 12.04.2022),", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning velosiped va individual harakatchanlik vositalari harakati bo'limiga muvofiq,"),
        ("Согласно разделу 10 Правил дорожного движения РУз (ПКМ №172 от 12.04.2022) о скорости движения, в данной ситуации действует указанное ограничение/норма.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning harakat tezligi haqidagi 10-bo'limiga muvofiq, bu holatda ko'rsatilgan cheklov/me'yor amal qiladi."),
        ("Согласно Правилам дорожного движения РУз (ПКМ №172 от 12.04.2022), необходимо соблюдать установленную нормативную дистанцию/расстояние для данной ситуации.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ga muvofiq, bu holatda belgilangan me'yoriy masofa saqlanishi kerak."),
        ("Согласно Правилам дорожного движения РУз (ПКМ №172 от 12.04.2022, раздел о перевозке грузов/допуске ТС), в данной ситуации применяется указанная нормативная величина.", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ning yuk tashish/TVdan foydalanish bo'limiga muvofiq, bu holatda ko'rsatilgan me'yoriy qiymat qo'llaniladi."),
        ("ПДД РУз (ПКМ №172 от 12.04.2022).", "O'zR YHQ (VM 12.04.2022 y. 172-son qaror)ga muvofiq."),
    ]
    for a,b in repls2: s=s.replace(a,b)
    if re.search(r'[А-Яа-яЁё]', s):
        s=tr(s)
    return s.strip()'''
if old not in s:
    print('NOT FOUND')
else:
    open(p,'w',encoding='utf-8').write(s.replace(old, new))
    print('ok')
