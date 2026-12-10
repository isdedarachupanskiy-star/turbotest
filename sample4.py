import json
d=json.load(open('questions.json','r',encoding='utf-8'))
qs=d['questions']
for i in [0,1,2,28,100,500,1279]:
    q=qs[i]
    print('===')
    print('N', q['number'], 'correct', q['correct_option'], 'opts', len(q['options']))
    print('RU:', q['text'][:120])
    print('UZ:', q['text_uz'][:160])
    print('CY:', q['text_uz_cyrl'][:160])
    print('OPT_UZ:', q['options_uz'][:2])
    print('EX_UZ:', (q.get('explanation_uz') or '')[:160])
