import sys
p='app.js'
s=open(p,'r',encoding='utf-8').read()

# search empty
old = """    if (results.length === 0) {
      searchResults.innerHTML = <div class=\"sr-empty\">��祣� �� ������� �� ������ <>.</div>;
      return;
    }"""
# find by anchor
start = s.find('if (results.length === 0) {')
end = s.find('searchResults.innerHTML = results.map(qq => {')
if start==-1 or end==-1:
    print('miss', start, end); sys.exit(1)
new = """    if (results.length === 0) {
      searchResults.innerHTML = <div class=\"sr-empty\"> \\\"\\\".</div>;
      return;
    }

    """
s=s[:start]+new+s[end:]
open(p,'w',encoding='utf-8').write(s)
print('ok')
