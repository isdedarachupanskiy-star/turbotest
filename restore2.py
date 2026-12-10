import json, os, sys, importlib
# restore from backup2 to remove corrupted uz texts, keep RU/explanations
bak=json.load(open('questions_backup2.json','r',encoding='utf-8'))
data=bak
for q in data['questions']:
    for k in ['text_uz','options_uz','explanation_uz','text_uz_cyrl','options_uz_cyrl','explanation_uz_cyrl','uz_source','uz_cyrl_source']:
        if k not in q:
            q[k]=[] if k.startswith('options') else ''
open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
print('restored clean')
