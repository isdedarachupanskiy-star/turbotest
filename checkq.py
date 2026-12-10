import json
# verify questions.js structure
s=open('questions.js','r',encoding='utf-8').read()
assert s.startswith('window.PDD_DATA = ')
assert s.rstrip().endswith(';')
# parse the JSON payload
payload = s[len('window.PDD_DATA = '):].rstrip().rstrip(';')
d=json.loads(payload)
qs=d['questions']
print('questions', len(qs))
print('min', min(q['number'] for q in qs), 'max', max(q['number'] for q in qs))
# check required fields
bad=0
for q in qs:
    if not q.get('text') or not q.get('options') or not isinstance(q.get('correct_option'),int): bad+=1
print('bad_core', bad)
