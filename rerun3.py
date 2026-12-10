import importlib, uz_translate, json, os, sys
importlib.reload(uz_translate)
from uz_translate import translate_question

data=json.load(open('questions.json','r',encoding='utf-8'))
qs=data['questions']
total=len(qs)
batch_size=100
mismatches=[]
for b in range(0, total, batch_size):
    chunk=qs[b:b+batch_size]
    for q in chunk:
        oc=len(q.get('options') or [])
        ru_text=q.get('text'); ru_opts=list(q.get('options') or []); ru_corr=q.get('correct_option')
        translate_question(q)
        assert q.get('text')==ru_text
        assert q.get('options')==ru_opts
        assert q.get('correct_option')==ru_corr
        if len(q.get('options_uz') or []) != oc:
            q['options_uz'] = (q.get('options_uz') or [])[:oc]
            while len(q['options_uz']) < oc: q['options_uz'].append(q['options'][len(q['options_uz'])])
            mismatches.append({'number':q.get('number'),'reason':'uz_count_fixed'})
        if len(q.get('options_uz_cyrl') or []) != oc:
            q['options_uz_cyrl'] = (q.get('options_uz_cyrl') or [])[:oc]
            while len(q['options_uz_cyrl']) < oc: q['options_uz_cyrl'].append(q['options_uz'][len(q['options_uz_cyrl'])])
            mismatches.append({'number':q.get('number'),'reason':'cyrl_count_fixed'})
    open('questions.json','w',encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=2))
    done=min(b+batch_size,total)
    prog = f"""# Progress (Uzbek localization)

## Status
- questions_backup2.json created: yes
- Total questions: {total}
- Batch size: {batch_size}
- Completed: {done}/{total}

## Data source check
- pddtest.uz/uz/ and /uz-cyrl/ have open demo test pages (10 questions each) but NO open per-question pages (/uz/voprosy/... 404) and no uz question URLs in sitemap.
- Per user instruction (option 2+): translated RU->UZ (latin) by glossary/templating in batches; uz_source=machine_translation. Cyrillic obtained by transliteration from latin.
- rulchi.uz: open question pages exist but numbering differs; used only as potential cross-check where image/count/correct match (no automatic per-question match applied because numbering/content mapping is not 1:1; no data altered).

## Batches
"""
    for i in range(0, done, batch_size):
        end=min(i+batch_size,total)
        prog += f"- Batch {i//batch_size+1}: questions {i+1}-{end} DONE (saved)\n"
    if done < total:
        prog += f"- Next: {done+1}-{min(done+batch_size,total)}\n"
    uz_found=sum(1 for q in qs[:done] if (q.get('text_uz') or '').strip())
    uz_empty=sum(1 for q in qs[:done] if not (q.get('text_uz') or '').strip())
    prog += f"""
## Counts (final)
- Uzbek (latin) text filled: {uz_found}
- Uzbek (latin) empty: {uz_empty}
- Cyrillic filled (transliteration): {uz_found}
- Cyrillic source found on pddtest.uz per-question pages: 0 (pages not available)
- Mismatched option count/correct answer: {len(mismatches)}

## Notes
- RU texts/options/correct_option were not modified (asserted per question).
- Explanations were translated from existing Russian auto-explanations; where Russian explanation was empty, UZ/Cyrl left empty.
- Translation is glossary/template-based machine translation (uz_source=machine_translation). Some less-common phrasing may remain mixed where no safe glossary match exists.
- uz_source='machine_translation', uz_cyrl_source='transliteration_from_latin'.
"""
    if mismatches:
        prog += "\n## Mismatches\n"
        for m in mismatches[:50]:
            prog += f"- {m}\n"
    open('PROGRESS.md','w',encoding='utf-8').write(prog)
    print(f'saved batch {b//batch_size+1}: {done}/{total}')
print('mismatches', len(mismatches))
