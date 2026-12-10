import json, re
d=json.load(open('questions.json','r',encoding='utf-8'))
q=d['questions'][0]
e=q['explanation']
print(e[:200])
print('---')
# test regex
m=re.search(r"Согласно п\.\s*([\d\–\-\s,]+?)\s*ПДД РУз \(ПКМ №172 от 12\.04\.2022\)\.", e)
print(m)
