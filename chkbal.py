p='app.js'
s=open(p,'r',encoding='utf-8').read()
# balance check
stack=[]; pairs={'(':')','[':']','{':'}'}
line=1
err=None
in_str=None
escape=False
in_tpl=False
for i,c in enumerate(s):
    if c=='\n': line+=1
    if escape:
        escape=False; continue
    if c=='\\':
        escape=True; continue
    if in_tpl:
        if c=='': in_tpl=False
        continue
    if in_str:
        if c==in_str: in_str=None
        continue
    if c=='': in_tpl=True; continue
    if c in ('\"', \"'\"):
        in_str=c; continue
    if c in pairs: stack.append((c,i,line))
    elif c in pairs.values():
        if not stack:
            err=('extra close', c, 'at line', line); break
        o,_,ol=stack.pop()
        if pairs[o]!=c:
            err=('mismatch', o, 'opened line', ol, 'got', c, 'at line', line); break
if err: print(err)
else:
    print('unbalanced', len(stack))
