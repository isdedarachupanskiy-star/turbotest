import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
old = """  function finishSession(timeUp) {
    const s = currentSession;
    if (!s) return;
    s.finished = true;
    stopTimer();"""
new = """  function finishSession(timeUp) {
    const s = currentSession;
    if (!s) return;
    s.finished = true;
    s._lastTimeUp = !!timeUp;
    stopTimer();"""
if old in s:
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
else:
    print('miss')
