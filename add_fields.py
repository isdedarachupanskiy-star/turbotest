import json, os

data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
added=0
for q in qs:
    for k in ['text_uz','options_uz','explanation_uz','text_uz_cyrl','options_uz_cyrl','explanation_uz_cyrl','uz_source','uz_cyrl_source']:
        if k not in q:
            if k.startswith('options'): q[k]=[]
            else: q[k]=''
            added+=1
# also ensure explanation_source exists
open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
print('questions', len(qs), 'fields_added', added)
