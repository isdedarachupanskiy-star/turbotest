import json, os, re
# restore questions.json from backup2 to undo bad batch1 translation
bak=json.load(open('questions_backup2.json','r',encoding='utf-8'))
cur=json.load(open('questions.json','r',encoding='utf-8'))
# keep structure but restore text/option/explanation fields and ensure uz fields exist empty
# Actually easier: start from backup2 and add uz fields
data=bak
for q in data['questions']:
    for k in ['text_uz','options_uz','explanation_uz','text_uz_cyrl','options_uz_cyrl','explanation_uz_cyrl','uz_source','uz_cyrl_source']:
        if k not in q:
            q[k]=[] if k.startswith('options') else ''
open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
print('restored from backup2, uz fields reset')
