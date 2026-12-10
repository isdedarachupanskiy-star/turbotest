s=open('app.js','r',encoding='utf-8').read()
start = s.find("  const I18N = {")
end = s.find("  function t(key, ...args){")
print(start, end)
# show lines around end
lines=s.split('\n')
# find the line index of function t
for i,l in enumerate(lines):
    if "function t(key, ...args){" in l:
        print('t at line', i+1)
        # show 5 lines before
        for j in range(max(0,i-5), i+2):
            print(f'{j+1}: {lines[j]}')
        break
