s=open('app.js','r',encoding='utf-8').read()
# check for duplicate I18N blocks / key lines
print('brandSub count:', s.count("brandSub:'Подготовка к экзамену'"))
print('brandSub uz count:', s.count("brandSub:'Imtihonga tayyorgarlik'"))
print('const I18N count:', s.count('const I18N = {'))
# show around line 87-92 again
lines=s.split('\n')
for i in range(82,96):
    print(f'{i+1}: {lines[i]}')
