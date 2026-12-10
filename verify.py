import json, re
d=json.load(open('questions.json','r',encoding='utf-8'))
qs=d['questions']
total=len(qs)
uz = sum(1 for q in qs if (q.get('text_uz') or '').strip())
uzc = sum(1 for q in qs if (q.get('text_uz_cyrl') or '').strip())
expl_uz = sum(1 for q in qs if (q.get('explanation_uz') or '').strip())
mismatch = []
for q in qs:
    if len(q.get('options_uz') or []) != len(q.get('options') or []): mismatch.append(q['number'])
    if len(q.get('options_uz_cyrl') or []) != len(q.get('options') or []): mismatch.append(('c',q['number']))
    if q.get('correct_option') not in range(1, len(q.get('options') or [])+1): mismatch.append(('badcorrect',q['number']))
print('total', total)
print('uz_text', uz)
print('uz_cyrl_text', uzc)
print('expl_uz', expl_uz)
print('mismatches', len(mismatch), mismatch[:10])
# sample
q=qs[0]
print('---')
print(q['text'])
print(q['text_uz'])
print(q['text_uz_cyrl'])
print(q['options_uz'])
print(q['explanation_uz'][:120])
