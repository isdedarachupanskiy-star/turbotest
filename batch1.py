import json, sys, os
sys.path.insert(0, os.getcwd())
from uz_translate import translate_question
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# batch 1: 0-99
for q in qs[0:100]:
    translate_question(q)
open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
print('batch1 done')
# show samples
for i in [0,1,2,27]:
    q=qs[i]
    print('---',q['number'])
    print('RU:',q['text'][:120])
    print('UZ:',q['text_uz'][:140])
    print('CY:',q['text_uz_cyrl'][:140])
