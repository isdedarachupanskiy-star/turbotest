import json
d=json.load(open('questions.json','r',encoding='utf-8'))
qs=d['questions']
for i in [0,1,2,28,100,500]:
    q=qs[i]
    print('===')
    print('N', q['number'])
    print('RU:', q['text'][:120])
    print('UZ:', q['text_uz'][:160])
    print('CY:', q['text_uz_cyrl'][:160])
    print('OPT RU:', q['options'][:2])
    print('OPT UZ:', q['options_uz'][:2])
    print('EX UZ:', (q.get('explanation_uz') or '')[:140])
