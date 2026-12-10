import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()
# debug checker
stack=[]; pairs={'(':')','[':']','{':'}'}
line=1
err=None
in_str=None
escape=False
in_tpl=False
tpl_expr_depth=0
i=0
while i < len(s):
    c=s[i]
    if c=='\n': line+=1
    if escape:
        escape=False; i+=1; continue
    if c=='\\':
        escape=True; i+=1; continue
    if in_tpl:
        if c=='' and tpl_expr_depth==0:
            in_tpl=False
        elif c=='$' and i+1 < len(s) and s[i+1]=='{' :
            stack.append(('{',i,line))
            tpl_expr_depth += 1
        elif c=='}' and tpl_expr_depth>0:
            if not stack:
                err=('extra close', c, 'at line', line); break
            o,_,ol=stack.pop()
            if o!='{':
                err=('mismatch', o, 'opened line', ol, 'got', c, 'at line', line); break
            tpl_expr_depth -= 1
        elif c=='{' and tpl_expr_depth>0:
            stack.append(('{',i,line))
        elif c=='}' and tpl_expr_depth==0:
            # end of something inside template? shouldn't happen
            pass
        i+=1
        continue
    if in_str:
        if c==in_str: in_str=None
        i+=1; continue
    if c=='':
        in_tpl=True; i+=1; continue
    if c=='\"' or c==\"'\":
        in_str=c; i+=1; continue
    if c in pairs:
        stack.append((c,i,line))
    elif c in pairs.values():
        if not stack:
            err=('extra close', c, 'at line', line); break
        o,_,ol=stack.pop()
        if pairs[o]!=c:
            err=('mismatch', o, 'opened line', ol, 'got', c, 'at line', line); break
    # debug around problem area
    if line >= 1014 and line <= 1018 and c in '{}()[]':
        print('L',line,c,'stack_top', stack[-1] if stack else None)
    i+=1

if err: print('ERR', err)
else:
    print('unbalanced', len(stack))
    if stack: print('last', stack[-1])
