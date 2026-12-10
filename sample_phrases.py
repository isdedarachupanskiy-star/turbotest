import json, re
from collections import Counter
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# common phrases
phrases=Counter()
for q in qs:
    t=q['text']
    # first words
    phrases[t[:60]]+=1
# show some
for k,v in phrases.most_common(20):
    print(v,'|',k)
