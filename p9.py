import sys
p='app.js'
s=open(p,'r',encoding='utf-8').write = None
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# store lastTimeUp
old = """  function finishSession(timeUp = false) {
    const s = currentSession;
    if (!s) return;
    stopExamTimer();
    s.finished = true;"""
new = """  function finishSession(timeUp = false) {
    const s = currentSession;
    if (!s) return;
    stopExamTimer();
    s.finished = true;
    s._lastTimeUp = !!timeUp;"""
if old in s:
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
else:
    print('miss')
