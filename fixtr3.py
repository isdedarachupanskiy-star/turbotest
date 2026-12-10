import sys
p='uz_translate.py'
s=open(p,'r',encoding='utf-8').read()

# Make tr() safer: no char-by-char word map that destroys text; only phrase replacements + a few safe whole-word tokens
old = r"""# word-boundary single-word replacements (safe)
WORD_MAP = {
    \"Вы\": \"Siz\", \"вы\": \"siz\", \"Вам\": \"Sizga\", \"вам\": \"sizga\", \"Ваши\": \"Sizning\", \"ваши\": \"sizning\",
    \"Ваш\": \"Sizning\", \"ваш\": \"sizning\",
    \"да\": \"ha\", \"Нет\": \"Yo'q\", \"нет\": \"yo'q\",
    \"и\": \"va\", \"или\": \"yoki\", \"не\": \"emas\",
    \"на\": \"\", \"в\": \"\", \"до\": \"gacha\", \"от\": \"dan\", \"из\": \"dan\", \"по\": \"bo'yicha\",
    \"со\": \"bilan\", \"с\": \"bilan\", \"к\": \"ga\", \"за\": \"uchun\", \"при\": \"\", \"для\": \"uchun\",
    \"где\": \"qayerda\", \"когда\": \"qachon\", \"как\": \"qanday\", \"что\": \"nima\", \"кто\": \"kim\",
    \"какой\": \"qaysi\", \"какая\": \"qaysi\", \"какие\": \"qaysi\", \"каком\": \"qaysi\", \"какую\": \"qaysi\", \"каким\": \"qaysi\",
    \"этот\": \"ushbu\", \"эта\": \"ushbu\", \"это\": \"bu\", \"этом\": \"ushbu\", \"этой\": \"ushbu\",
    \"данный\": \"ushbu\", \"данной\": \"ushbu\", \"данном\": \"ushbu\", \"данную\": \"ushbu\",
    \"все\": \"barcha\", \"всех\": \"barcha\", \"любом\": \"istalgan\",
    \"можно\": \"mumkin\", \"нельзя\": \"mumkin emas\",
    \"лет\": \"yosh\", \"года\": \"yosh\", \"год\": \"yil\",
    \"метров\": \"metr\", \"метра\": \"metr\", \"метр\": \"metr\",
    \"км/ч\": \"km/soat\", \"секунду\": \"soniyada\", \"секунд\": \"soniya\",
    \"справа\": \"o'ngdan\", \"слева\": \"chapdan\", \"прямо\": \"to'g'ri\",
    \"направо\": \"o'ngga\", \"налево\": \"chapga\",
    \"первым\": \"birinchi\", \"вторым\": \"ikkinchi\", \"третьим\": \"uchinchi\", \"последним\": \"oxirgi\",
    \"синий\": \"ko'k\", \"Синий\": \"Ko'k\", \"красный\": \"qizil\", \"Красный\": \"Qizil\",
    \"зеленый\": \"yashil\", \"желтый\": \"sariq\", \"красного\": \"qizil\", \"зеленого\": \"yashil\",
    \"Белый\": \"Oq\", \"белый\": \"oq\",
    \"включенным\": \"yoqilgan\", \"выключенным\": \"o'chirilgan\",
    \"ближний\": \"yaqin\", \"дальний\": \"uzoq\", \"свет\": \"yorug'lik\",
}"""
if old not in s:
    print('not found')
    sys.exit(1)
new = r"""# Safe whole-word replacements only (won't mangle inside words)
WORD_MAP = {
    "Вы": "Siz", "вы": "siz", "Вам": "Sizga", "вам": "sizga", "Ваши": "Sizning", "ваши": "sizning",
    "Ваш": "Sizning", "ваш": "sizning",
    "ли": "", "Да": "Ha", "да": "ha", "Нет": "Yo'q", "нет": "yo'q",
    "или": "yoki", "если": "agar",
    "где": "qayerda", "когда": "qachon", "как": "qanday", "что": "nima", "кто": "kim",
    "этот": "ushbu", "эта": "ushbu", "это": "bu", "этом": "ushbu", "этой": "ushbu",
    "данный": "ushbu", "данной": "ushbu", "данном": "ushbu", "данную": "ushbu",
    "все": "barcha", "всех": "barcha", "любом": "istalgan",
    "можно": "mumkin", "нельзя": "mumkin emas",
    "лет": "yosh", "года": "yosh", "год": "yil",
    "метров": "metr", "метра": "metr", "метр": "metr",
    "секунду": "soniyada", "секунд": "soniya",
    "справа": "o'ngdan", "слева": "chapdan", "прямо": "to'g'ri",
    "направо": "o'ngga", "налево": "chapga",
    "первым": "birinchi", "первой": "birinchi", "вторым": "ikkinchi", "второй": "ikkinchi",
    "третьим": "uchinchi", "третьей": "uchinchi", "последним": "oxirgi", "последней": "oxirgi",
    "Синий": "Ko'k", "синий": "ko'k", "Красный": "Qizil", "красный": "qizil",
    "зеленый": "yashil", "зеленого": "yashil", "желтый": "sariq", "красного": "qizil",
    "Белый": "Oq", "белый": "oq",
    "включенным": "yoqilgan", "выключенным": "o'chirilgan",
    "ближний": "yaqin", "дальний": "uzoq",
}"""
s=s.replace(old,new)
old2 = r"""    # word-boundary replacements for remaining Russian words (only safe ones)
    def repl_word(m):
        w = m.group(0)
        return WORD_MAP.get(w, WORD_MAP.get(w.lower(), w))
    # apply to Cyrillic words only
    # skip very short dangerous words that were removed from WORD_MAP (в,на,с,к,у,о,при) - not in map now
    safe_map = {k:v for k,v in WORD_MAP.items() if k.lower() not in ('в','на','с','к','у','о','при','по','за','до','от','из','со','и','не')}
    def repl_safe(m):
        w = m.group(0)
        return safe_map.get(w, safe_map.get(w.lower(), w))
    s = re.sub(r'\b[А-Яа-яЁёA-Za-z/]+\b', repl_safe, s)"""
new2 = r"""    # safe whole-word replacements (only exact tokens from WORD_MAP)
    def repl_safe(m):
        w = m.group(0)
        if w in WORD_MAP:
            return WORD_MAP[w]
        wl = w.lower()
        if wl in WORD_MAP:
            rep = WORD_MAP[wl]
            if w[:1].isupper() and rep:
                return rep[:1].upper() + rep[1:]
            return rep
        return w
    s = re.sub(r"\b[А-Яа-яЁёA-Za-z/]+\b", repl_safe, s)"""
if old2 not in s:
    print('not found2')
    sys.exit(1)
s=s.replace(old2,new2)
open(p,'w',encoding='utf-8').write(s)
print('ok')
