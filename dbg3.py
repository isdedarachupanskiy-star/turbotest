import json
d=json.load(open('questions.json','r',encoding='utf-8'))
q=d['questions'][0]
print(repr(q['explanation'][:60]))
