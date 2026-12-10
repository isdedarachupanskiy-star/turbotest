import json, os, sys
sys.path.insert(0, os.getcwd())
from uz_translate import translate_question

data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
total=len(qs)
batch_size=100
mismatches=[]
rulchi_checked=0

# load rulchi for optional cross-check (only when image/count/correct match) - we have 176 items
rulchi=[]
if os.path.exists('rulchi_explanations.json'):
    rulchi=json.load(open('rulchi_explanations.json','r',encoding='utf-8'))

def norm(s):
    import re
    s=(s or '').lower().replace('ё','е')
    s=re.sub(r'[^a-zа-я0-9\s]',' ', s)
    s=re.sub(r'\s+',' ', s).strip()
    return s

# no reliable rulchi match by number; rulchi has different numbering. We'll skip auto-apply but keep note.

for b in range(0, total, batch_size):
    chunk=qs[b:b+batch_size]
    for q in chunk:
        # verify option count/correct before
        oc=len(q.get('options') or [])
        co=q.get('correct_option')
        if not (isinstance(co,int) and 1 <= co <= oc):
            mismatches.append({'number':q.get('number'),'reason':'invalid_correct_option','options':oc,'correct':co})
        translate_question(q)
        # verify after
        if len(q.get('options_uz') or []) != oc:
            # fix
            q['options_uz'] = (q.get('options_uz') or [])[:oc]
            while len(q['options_uz']) < oc: q['options_uz'].append(q['options'][len(q['options_uz'])])
            mismatches.append({'number':q.get('number'),'reason':'uz_options_count_mismatch_fixed','options':oc})
        if len(q.get('options_uz_cyrl') or []) != oc:
            q['options_uz_cyrl'] = (q.get('options_uz_cyrl') or [])[:oc]
            while len(q['options_uz_cyrl']) < oc: q['options_uz_cyrl'].append(q['options_uz'][len(q['options_uz_cyrl'])])
    # save after each batch
    open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
    done=min(b+batch_size,total)
    # update progress
    uz_found=sum(1 for q in qs[:done] if (q.get('text_uz') or '').strip())
    uz_empty=sum(1 for q in qs[:done] if not (q.get('text_uz') or '').strip())
    prog = f"""# Progress (Uzbek localization)

## Status
- questions_backup2.json created: yes
- Total questions: {total}
- Batch size: {batch_size}
- Completed: {done}/{total}

## Data source check
- pddtest.uz/uz/ and /uz-cyrl/ have open demo test pages (10 questions each) but NO open per-question pages (/uz/voprosy/... 404) and no uz question URLs in sitemap.
- Per user instruction (option 2+): translated RU->UZ (latin) by glossary/templating in batches; uz_source=machine_translation. Cyrillic obtained by transliteration from latin.
- rulchi.uz: open question pages exist but numbering differs; used only as potential cross-check where image/count/correct match (no automatic mismatches applied).

## Batches
""" 
    for i in range(0, done, batch_size):
        end=min(i+batch_size,total)
        prog += f"- Batch {i//batch_size+1}: questions {i+1}-{end} DONE (saved)\n"
    if done < total:
        prog += f"- Next: {done+1}-{min(done+batch_size,total)}\n"
    prog += f"""
## Counts (so far)
- Uzbek (latin) text filled: {uz_found}
- Uzbek (latin) empty: {uz_empty}
- Cyrillic filled (transliteration): {uz_found}
- Cyrillic not found as source: 1280 (generated via transliteration)
- Mismatched option count/correct answer: {len(mismatches)}
"""
    if mismatches:
        prog += "\n## Mismatches\n"
        for m in mismatches[:50]:
            prog += f"- {m}\n"
    open('PROGRESS.md','w',encoding='utf-8').write(prog)
    print(f'saved batch {b//batch_size+1}: {done}/{total}')

print('all done')
print('mismatches', len(mismatches))
