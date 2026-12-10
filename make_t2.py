# add uz/uz-cyrl explanation handling in app.js later; now build a better translator
content = r'''
# -*- coding: utf-8 -*-
import re
from uz_translit import latin_to_cyrillic

# Common full-sentence / template translations (exact or regex)
EXACT = {
    "Да": "Ha",
    "Нет": "Yo'q",
    "Все перечисленное": "Yuqoridagilarning barchasi",
    "Все вышеперечисленное": "Yuqoridagilarning barchasi",
    "Все ответы верны": "Barcha javoblar to'g'ri",
    "Все варианты верны": "Barcha variantlar to'g'ri",
    "Ничего из перечисленного": "Yuqoridagilarning hech biri",
    "Ни один из ответов": "Javoblarning hech biri",
    "Только А": "Faqat A",
    "Только Б": "Faqat B",
    "Только В": "Faqat V",
    "Только А и Б": "Faqat A va B",
    "Только Б и В": "Faqat B va V",
    "Только А и В": "Faqat A va V",
    "Во всех направлениях": "Barcha yo'nalishlarda",
    "Во всех": "Barchasida",
    "В любом": "Istalganida",
    "Не запрещается": "Taqiqlanmaydi",
    "Запрещается": "Taqiqlanadi",
    "Разрешается": "Ruxsat etiladi",
}

# Phrase glossary (Russian -> Uzbek Latin), longest first
G = [
    ("Водитель какого транспортного средства должен уступить дорогу?", "Qaysi transport vositasi haydovchisi yo'l berishi kerak?"),
    ("Водитель какого транспортного средства имеет право на первоочередное движение?", "Qaysi transport vositasi haydovchisi birinchi bo'lib harakatlanish huquqiga ega?"),
    ("Водитель какого транспортного средства нарушил правила стоянки?", "Qaysi transport vositasi haydovchisi to'xtab turish qoidalarini buzdi?"),
    ("Кто из водителей нарушил правила стоянки?", "Haydovchilardan qaysi biri to'xtab turish qoidalarini buzdi?"),
    ("В каком направлении разрешено движение?", "Qaysi yo'nalishda harakatlanishga ruxsat berilgan?"),
    ("В каком направлении запрещено движение?", "Qaysi yo'nalishda harakatlanish taqiqlangan?"),
    ("Каким транспортным средствам разрешено движение?", "Qaysi transport vositalariga harakatlanishga ruxsat berilgan?"),
    ("Движение разрешено:", "Harakatlanishga ruxsat berilgan:"),
    ("Разворот запрещается:", "Aylanib olish taqiqlanadi:"),
    ("Разрешается ли остановка в указанном месте?", "Ko'rsatilgan joyda to'xtashga ruxsat etiladimi?"),
    ("Разрешена ли остановка в этом месте?", "Bu joyda to'xtashga ruxsat etiladimi?"),
    ("Разрешено ли выполнить разворот?", "Aylanib olishga ruxsat etiladimi?"),
    ("Разрешен ли разворот?", "Aylanib olishga ruxsat etiladimi?"),
    ("Разрешен ли обгон?", "Quvib o'tishga ruxsat etiladimi?"),
    ("Разрешается ли обгон?", "Quvib o'tishga ruxsat etiladimi?"),
    ("Что означает этот знак?", "Ushbu belgi nimani anglatadi?"),
    ("Что обозначает этот знак?", "Ushbu belgi nimani bildiradi?"),
    ("Что означает эта разметка?", "Ushbu yo'l chizig'i nimani anglatadi?"),
    ("Что обозначает данная разметка?", "Ushbu yo'l chizig'i nimani bildiradi?"),
    ("Как называется этот знак?", "Ushbu belgi qanday nomlanadi?"),
    ("Этот дорожный знак:", "Ushbu yo'l belgisi:"),
    ("Этот дорожный знак обозначает:", "Ushbu yo'l belgisi quyidagini bildiradi:"),
    ("Этот дорожный знак предупреждает:", "Ushbu yo'l belgisi quyidagi haqida ogohlantiradi:"),
    ("Этот знак предупреждает о приближении к перекрестку, на котором Вы:", "Ushbu belgi siz yaqinlashayotgan chorraha haqida ogohlantiradi, unda siz:"),
    ("Вторым проедет перекресток:", "Chorrahani ikkinchi bo'lib kesib o'tadi:"),
    ("Первым проедет перекресток:", "Chorrahani birinchi bo'lib kesib o'tadi:"),
    ("Последним проедет перекресток:", "Chorrahani oxirgi bo'lib kesib o'tadi:"),
    ("Третьим проедет перекресток:", "Chorrahani uchinchi bo'lib kesib o'tadi:"),
    ("Синий автомобиль проедет перекресток:", "Ko'k avtomobil chorrahani kesib o'tadi:"),
    ("Красный автомобиль проедет перекресток:", "Qizil avtomobil chorrahani kesib o'tadi:"),
    ("Транспортные средства проедут перекресток в следующем порядке:", "Transport vositalari chorrahani quyidagi tartibda kesib o'tadi:"),
    ("Транспортные средства проедут перекресток следующем порядке:", "Transport vositalari chorrahani quyidagi tartibda kesib o'tadi:"),
    ("Автомобили проедут перекресток в следующем порядке:", "Avtomobillar chorrahani quyidagi tartibda kesib o'tadi:"),
    ("Вы намерены повернуть налево. Ваши действия?", "Siz chapga burilmoqchisiz. Harakatingiz qanday bo'ladi?"),
    ("Вы намерены повернуть направо. Ваши действия?", "Siz o'ngga burilmoqchisiz. Harakatingiz qanday bo'ladi?"),
    ("Вы намерены проехать перекресток в прямом направлении. Ваши действия?", "Siz chorrahani to'g'riga kesib o'tmoqchisiz. Harakatingiz qanday bo'ladi?"),
    ("Вы намерены повернуть налево. Кому следует уступить дорогу?", "Siz chapga burilmoqchisiz. Kimga yo'l berishingiz kerak?"),
    ("Вы намерены повернуть направо. Кому следует уступить дорогу?", "Siz o'ngga burilmoqchisiz. Kimga yo'l berishingiz kerak?"),
    ("Кому Вы должны уступить дорогу?", "Siz kimga yo'l berishingiz kerak?"),
    ("В данной ситуации:", "Ushbu holatda:"),
    ("В данной ситуации", "Ushbu holatda"),
    ("В этом случае:", "Bu holda:"),
    ("В этом случае", "Bu holda"),
    ("При движении в прямом направлении", "To'g'ri yo'nalishda harakatlanganda"),
    ("При повороте налево", "Chapga burilganda"),
    ("При повороте направо", "O'ngga burilganda"),
    ("в прямом направлении", "to'g'ri yo'nalishda"),
    ("в населенном пункте", "aholi punktida"),
    ("вне населенного пункта", "aholi punktidan tashqarida"),
    ("в жилой зоне", "turar-joy zonasida"),
    ("на перекрестке", "chorrahada"),
    ("на пешеходном переходе", "piyodalar o'tish joyida"),
    ("по обочине", "yo'l chetida"),
    ("на обочине", "yo'l chetida"),
    ("задним ходом", "orqaga harakatlanib"),
    ("со скоростью", "tezlikda"),
    ("не менее", "kamida"),
    ("не более", "ko'pi bilan"),
    ("более", "dan ortiq"),
    ("менее", "dan kam"),
    ("дорожно-транспортного происшествия", "yo'l-transport hodisasining"),
    ("дорожно-транспортное происшествие", "yo'l-transport hodisasi"),
    ("аварийную световую сигнализацию", "avariya yorug'lik signalizatsiyasini"),
    ("аварийной световой сигнализацией", "avariya yorug'lik signalizatsiyasi"),
    ("знак аварийной остановки", "avariya to'xtash belgisini"),
    ("проблесковый маячок оранжевого цвета", "to'q sariq rangli miltillovchi mayoqqich"),
    ("проблесковый маячок синего цвета", "ko'k rangli miltillovchi mayoqqich"),
    ("специальный звуковой сигнал", "maxsus tovush signali"),
    ("специальные звуковые сигналы", "maxsus tovush signallari"),
    ("средств индивидуальной мобильности", "individual harakatchanlik vositalarining"),
    ("индивидуальных транспортных средств", "individual transport vositalarining"),
    ("маршрутных транспортных средств", "marshrut transport vositalarining"),
    ("транспортных средств", "transport vositalarining"),
    ("транспортные средства", "transport vositalari"),
    ("транспортного средства", "transport vositasining"),
    ("транспортное средство", "transport vositasi"),
    ("транспортному средству", "transport vositasiga"),
    ("легковой автомобиль", "yengil avtomobil"),
    ("грузовой автомобиль", "yuk avtomobili"),
    ("железнодорожного переезда", "temir yo'l kesishmasining"),
    ("железнодорожный переезд", "temir yo'l kesishmasi"),
    ("пешеходного перехода", "piyodalar o'tish joyining"),
    ("пешеходный переход", "piyodalar o'tish joyi"),
    ("пешеходном переходе", "piyodalar o'tish joyida"),
    ("проезжей части", "qatnov qismining"),
    ("проезжую часть", "qatnov qismini"),
    ("проезжая часть", "qatnov qismi"),
    ("полосу движения", "harakatlanish yo'lagini"),
    ("полоса движения", "harakatlanish yo'lagi"),
    ("полосы движения", "harakatlanish yo'laklari"),
    ("дорожной разметки", "yo'l chizig'ining"),
    ("дорожная разметка", "yo'l chizig'i"),
    ("дорожный знак", "yo'l belgisi"),
    ("дорожные знаки", "yo'l belgilari"),
    ("дорожного движения", "yo'l harakatining"),
    ("Правила дорожного движения", "Yo'l harakati qoidalari"),
    ("правила дорожного движения", "yo'l harakati qoidalari"),
    ("Правилам дорожного движения", "Yo'l harakati qoidalariga"),
    ("Согласно", "Muvofiq:"),
    ("светофора", "svetoforning"),
    ("светофор", "svetofor"),
    ("регулировщика", "tartibga soluvchining"),
    ("регулировщик", "tartibga soluvchi"),
    ("перекрестка", "chorrahaning"),
    ("перекрестке", "chorrahada"),
    ("перекресток", "chorrahani"),
    ("водитель", "haydovchi"),
    ("водителя", "haydovchining"),
    ("водителю", "haydovchiga"),
    ("водители", "haydovchilar"),
    ("водителей", "haydovchilarning"),
    ("пешехода", "piyodani"),
    ("пешеходу", "piyodaga"),
    ("пешеходы", "piyodalar"),
    ("пешеходов", "piyodalarni"),
    ("пешеход", "piyoda"),
    ("пассажиров", "yo'lovchilarni"),
    ("пассажиры", "yo'lovchilar"),
    ("автомобиля", "avtomobilning"),
    ("автомобилю", "avtomobilga"),
    ("автомобили", "avtomobillar"),
    ("автомобиль", "avtomobil"),
    ("мотоцикла", "mototsiklning"),
    ("мотоцикл", "mototsikl"),
    ("велосипедистов", "velosipedchilarning"),
    ("велосипедист", "velosipedchi"),
    ("автобуса", "avtobusning"),
    ("автобус", "avtobus"),
    ("движение", "harakatlanish"),
    ("движения", "harakatlanishning"),
    ("остановка", "to'xtash"),
    ("остановки", "to'xtashning"),
    ("стоянка", "to'xtab turish"),
    ("стоянки", "to'xtab turishning"),
    ("обгон", "quvib o'tish"),
    ("обгона", "quvib o'tishning"),
    ("разворот", "aylanib olish"),
    ("поворот", "burilish"),
    ("скорость", "tezlik"),
    ("скорости", "tezlikning"),
    ("запрещается", "taqiqlanadi"),
    ("разрешается", "ruxsat etiladi"),
    ("запрещено", "taqiqlangan"),
    ("разрешено", "ruxsat etilgan"),
    ("обязан", "majbur"),
    ("должен", "kerak"),
    ("должны", "kerak"),
    ("имеет право", "huquqiga ega"),
    ("не имеет права", "huquqiga ega emas"),
    ("уступить дорогу", "yo'l berish"),
    ("уступите дорогу", "yo'l bering"),
    ("не работает", "ishlamayapti"),
    ("рисунке", "rasmda"),
    ("рисунок", "rasm"),
    ("нарушил", "buzdi"),
    ("нарушает", "buzmoqda"),
    ("правила", "qoidalarni"),
    ("Как Вы должны поступить", "Siz qanday harakat qilishingiz kerak"),
    ("Как следует поступить", "Qanday harakat qilish kerak"),
    ("Что следует сделать", "Nima qilish kerak"),
    ("Какие действия", "Qanday harakatlar"),
    ("Разрешено ли", "Ruxsat etiladimi"),
    ("Разрешается ли", "Ruxsat etiladimi"),
    ("Запрещается ли", "Taqiqlanadimi"),
    ("Можно ли", "Mumkinmi"),
    ("Должны ли Вы", "Siz ... shartmisiz"),
    ("должны ли Вы", "siz ... shartmisiz"),
    ("при наличии", "mavjud bo'lganda"),
    ("в случае", "... holatida"),
    ("в том случае", "shu holatda"),
    ("если", "agar"),
    ("при", "... paytida"),
    ("только", "faqat"),
    ("также", "shuningdek"),
    ("или", "yoki"),
    ("не", "emas"),
    ("и", "va"),
]
G.sort(key=lambda x: len(x[0]), reverse=True)

def tr(text):
    if not text:
        return ""
    t = text.strip()
    if t in EXACT:
        return EXACT[t]
    # exact without trailing punctuation variants
    t2 = t.rstrip('.?!')
    if t2 in EXACT:
        res = EXACT[t2]
        # keep punctuation
        if t.endswith('?') and not res.endswith('?'): res += '?'
        return res
    s = t
    # apply glossary (case-sensitive, then lowercase/capitalized)
    for ru, uz in G:
        if ru in s:
            s = s.replace(ru, uz)
        ru_l = ru[0].lower()+ru[1:] if ru else ru
        uz_l = uz[0].lower()+uz[1:] if uz else uz
        if ru_l != ru and ru_l in s:
            s = s.replace(ru_l, uz_l)
        ru_u = ru.upper()
        if ru_u != ru and ru_u in s:
            s = s.replace(ru_u, uz.upper())
    # clean
    s = re.sub(r'\s+', ' ', s).strip()
    s = s.replace('Muvofiq:', "Muvofiq")
    s = s.replace('... paytida', '')
    s = s.replace('... holatida', 'holatida')
    s = s.replace('... shartmisiz', 'shartmisiz')
    s = re.sub(r'\s+', ' ', s).strip()
    return s

def tr_expl(text):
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
    return s.strip()

def translate_question(q):
    q['text_uz']=tr(q.get('text',''))
    q['options_uz']=[tr(o) for o in (q.get('options') or [])]
    q['explanation_uz']=tr_expl(q.get('explanation',''))
    q['uz_source']='machine_translation'
    q['text_uz_cyrl']=latin_to_cyrillic(q['text_uz'])
    q['options_uz_cyrl']=[latin_to_cyrillic(o) for o in q['options_uz']]
    q['explanation_uz_cyrl']=latin_to_cyrillic(q['explanation_uz'])
    q['uz_cyrl_source']='transliteration_from_latin'
    return q
'''
open('uz_translate.py','w',encoding='utf-8').write(content)
print('ok')
