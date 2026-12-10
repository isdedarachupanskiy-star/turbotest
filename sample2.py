import json
data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
# sample different lengths
for i in [0,1,2,10,50,100,200,500,800,1000,1200,1279]:
    q=qs[i]
    print('---',q['number'])
    print(q['text'][:200])
    for o in q['options'][:4]:
        print(' -',o[:120])
