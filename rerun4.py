import importlib, uz_translate, json
importlib.reload(uz_translate)
from uz_translate import translate_question
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# rerun only affected questions? easier rerun all quickly
for q in qs:
    oc=len(q.get('options') or [])
    ru_text=q.get('text'); ru_opts=list(q.get('options') or []); ru_corr=q.get('correct_option')
    translate_question(q)
    assert q.get('text')==ru_text and q.get('options')==ru_opts and q.get('correct_option')==ru_corr
open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
open('questions.js','w',encoding='utf-8').write('window.PDD_DATA = ' + json.dumps(data, ensure_ascii=False) + ';')
print('ok')
