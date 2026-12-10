# quick sanity: ensure uz_source set and options count matches
import json
d=json.load(open('questions.json','r',encoding='utf-8'))
qs=d['questions']
bad=[]
for q in qs:
    if q.get('uz_source') != 'machine_translation': bad.append(('src',q['number']))
    if len(q.get('options_uz') or []) != len(q.get('options') or []): bad.append(('opt',q['number']))
    if len(q.get('options_uz_cyrl') or []) != len(q.get('options') or []): bad.append(('optc',q['number']))
    if q.get('correct_option') < 1 or q.get('correct_option') > len(q.get('options') or []): bad.append(('corr',q['number']))
    # RU unchanged check against backup2
b2=json.load(open('questions_backup2.json','r',encoding='utf-8'))['questions']
ru_changed=[]
for a,b in zip(qs,b2):
    if a['text']!=b['text'] or a['options']!=b['options'] or a['correct_option']!=b['correct_option']:
        ru_changed.append(a['number'])
print('bad', len(bad), bad[:10])
print('ru_changed', len(ru_changed), ru_changed[:10])
