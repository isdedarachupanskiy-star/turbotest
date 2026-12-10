import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# when switching language while result is shown, rerender result
old = """        if (currentSession) { renderSessionChrome(); renderQuestion(); if (currentSession.finished) { /* result already rendered */ } }"""
new = """        if (currentSession) { 
          if (currentSession.finished) { showResult(currentSession._lastTimeUp || false); }
          else { renderSessionChrome(); renderQuestion(); }
        }"""
if old in s:
    s=s.replace(old,new)
    open(p,'w',encoding='utf-8').write(s)
    print('ok')
else:
    print('miss')
