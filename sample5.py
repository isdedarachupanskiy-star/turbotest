import json
d=json.load(open('questions.json','r',encoding='utf-8'))
qs=d['questions']
for i in [0,2,100,500,1279]:
    q=qs[i]
    print('===')
    print('N', q['number'])
    print('RU:', q['text'][:120])
    print('UZ:', q['text_uz'][:160])
    print('CY:', q['text_uz_cyrl'][:160])
    print('OPT_UZ:', q['options_uz'][:3])
