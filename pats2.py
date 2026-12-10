import json, re
from collections import Counter
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# find common full-text templates
starts=Counter()
for q in qs:
    t=q['text']
    # normalize numbers
    t2=re.sub(r'\d+','N',t)
    starts[t2[:80]]+=1
for k,v in starts.most_common(30):
    print(v,'|',k)
