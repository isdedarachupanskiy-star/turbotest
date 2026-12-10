import json
data = json.load(open('questions.json','r',encoding='utf-8'))
open('questions.js','w',encoding='utf-8').write('window.PDD_DATA = ' + json.dumps(data, ensure_ascii=False) + ';')
print('questions.js regenerated', len(data['questions']))
