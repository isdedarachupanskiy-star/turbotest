import sys
p='uz_translate.py'
s=open(p,'r',encoding='utf-8').read()

# Remove dangerous short replacements that break words
bad = [
    '''    ("в", "ichida"),''',
    '''    ("не", "emas"),''',
    '''    ("и", "va"),''',
    '''    ("на", "da"),''',
    '''    ("до", "gacha"),''',
    '''    ("за", "uchun"),''',
    '''    ("по", "bo'yicha"),''',
    '''    ("со", "bilan"),''',
    '''    ("от", "dan"),''',
    '''    ("из", "dan"),''',
    '''    ("к", "ga"),''',
    '''    ("с", "bilan"),''',
    '''    ("о", "haqida"),''',
    '''    ("у", "yonida"),''',
]
for b in bad:
    if b in s:
        s=s.replace(b+'\n','')
# also remove the ones I may have added differently
s=s.replace('    ("в", "ichida"),\n','')
s=s.replace('    ("не", "emas"),\n','')
s=s.replace('    ("и", "va"),\n','')

open(p,'w',encoding='utf-8').write(s)
print('ok')
