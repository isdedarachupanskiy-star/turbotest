import json, re
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# show unique patterns
pats={}
for q in qs:
    e=q.get('explanation','')
    # normalize number
    e2=re.sub(r'\d+(?:[–-]\d+)?','N', e)
    e2=re.sub(r'п\. N','п. N', e2)
    pats[e2]=pats.get(e2,0)+1
# top patterns
for k,v in sorted(pats.items(), key=lambda x:-x[1])[:15]:
    print('COUNT',v)
    print(k[:260])
    print()
