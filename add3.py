import sys
p='uz_translate.py'
s=open(p,'r',encoding='utf-8').read()

old = '''    ("проедете перекресток первым", "chorrahani birinchi bo'lib kesib o'tasiz"),
'''
if old not in s:
    print('not found')
    raise SystemExit(1)
new = old + r'''    ("Разрешает движение и информирует о том, что вскоре будет включен запрещающий сигнал", "Harakatlanishga ruxsat beradi va tez orada taqiqlovchi signal yoqilishi haqida xabar beradi"),
    ("Предупреждает о неисправности светофора", "Svetofor nosozligi haqida ogohlantiradi"),
    ("Запрещает дальнейшее движение", "Keyingi harakatlanishni taqiqlaydi"),
    ("Часть участка дороги, предназначенная для пешеходного перехода с дорожными знаками 5.16.1, 5.16.2 и дорожными полосами 1.14.1-1.14.3.", "5.16.1, 5.16.2 yo'l belgilari va 1.14.1-1.14.3 yo'l chiziqlari bilan belgilangan, piyodalar o'tishi uchun mo'ljallangan yo'l qismi."),
    ("Часть дороги, предназначенная для пешеходного движения и запрещенная для движения транспортных средств.", "Piyodalar harakati uchun mo'ljallangan va transport vositalari harakati taqiqlangan yo'l qismi."),
    ("Часть дороги, примыкающая к проезжей части, предназначенная для остановки транспортных средств.", "Qatnov qismiga tutashgan, transport vositalarini to'xtatish uchun mo'ljallangan yo'l qismi."),
    ("Остановиться на месте происшествия, записать фамилии и адреса очевидцев, сообщить о случившемся в милицию, принять меры для оказания доврачебной медицинской помощи пострадавшим", "Hodisa joyida to'xtash, guvohlarning familiyasi va manzillarini yozib olish, voqea haqida militsiyaga xabar berish, jabrlanganlarga tibbiy yordam ko'rsatish choralarini ko'rish"),
    ("Немедленно остановиться и оставаться на месте происшествия, включить аварийную световую сигнализацию и выставить знак аварийной остановки", "Darhol to'xtash va hodisa joyida qolish, avariya yorug'lik signalizatsiyasini yoqish va avariya to'xtash belgisini qo'yish"),
    ("Сообщить о случившемся в милицию и ожидать прибытия сотрудников милиции", "Voqea haqida militsiyaga xabar berish va militsiya xodimlari kelishini kutish"),
    ("сообщить о случившемся в милицию", "voqea haqida militsiyaga xabar berish"),
    ("принять меры для оказания доврачебной медицинской помощи пострадавшим", "jabrlanganlarga tibbiy yordam ko'rsatish choralarini ko'rish"),
    ("записать фамилии и адреса очевидцев", "guvohlarning familiyasi va manzillarini yozib olish"),
    ("Остановиться на месте происшествия", "Hodisa joyida to'xtash"),
    ("ожидать прибытия сотрудников милиции", "militsiya xodimlari kelishini kutish"),
    ("включить аварийную сигнализацию", "avariya signalizatsiyasini yoqish"),
    ("выставить знак аварийной остановки", "avariya to'xtash belgisini qo'yish"),
    ("остановиться и оставаться на месте происшествия", "to'xtash va hodisa joyida qolish"),
    ("остановиться", "to'xtash"),
    ("остановиться немедленно", "darhol to'xtash"),
    ("Должны ли Вы уступить дорогу", "Siz yo'l berishingiz shartmi"),
    ("должны ли Вы уступить дорогу", "siz yo'l berishingiz shartmi"),
    ("Вам разрешено продолжить движение", "Sizga harakatni davom ettirishga ruxsat berilgan"),
    ("Вам разрешается", "Sizga ruxsat etiladi"),
    ("Вам запрещается", "Sizga taqiqlanadi"),
'''
open(p,'w',encoding='utf-8').write(s.replace(old,new))
print('ok')
