import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# show the actual title line
for i,line in enumerate(s.split('\n'),1):
    if 'ticketIndex' in line and 'title' in line:
        print(i, repr(line[:120]))
    if "modeLabel: 'Р" in line or "modeLabel: '" in line and 'Билет' in line:
        print(i, repr(line[:120]))
