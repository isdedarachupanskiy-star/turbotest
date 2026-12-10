import os, re, json, time, ssl, urllib.request
from html import unescape

BASE='https://pddtest.uz'
SITEMAP='https://pddtest.uz/sitemap-voprosy.xml'
OUT_JSON='questions.json'
PROGRESS_JSON='scrape_progress.json'
REPORT_JSON='scrape_report.json'
IMG_DIR='images'
os.makedirs(IMG_DIR, exist_ok=True)

ctx = ssl.create_default_context()

def fetch(url, binary=False, tries=3):
    last=None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0 (educational project; local script)'})
            with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
                data = r.read()
            return data if binary else data.decode('utf-8','ignore')
        except Exception as e:
            last=e
            time.sleep(1+i)
    raise last

def parse_question_page(url, html):
    m = re.search(r'/(\d+)-', url)
    number = int(m.group(1)) if m else None

    qobj = None
    for m2 in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        try:
            obj = json.loads(m2.group(1).strip())
        except Exception:
            continue
        if isinstance(obj, dict) and obj.get('@type') == 'Quiz':
            qobj = obj
            break

    text = ''
    if qobj:
        parts = qobj.get('hasPart') or []
        if parts:
            text = (parts[0].get('text') or parts[0].get('name') or '').strip()
    if not text:
        h1 = re.search(r'<h1[^>]*>(.*?)</h1>', html, re.S|re.I)
        if h1:
            text = re.sub('<[^>]+>','',h1.group(1)).strip()
    text = unescape(text).strip()

    opts = []
    correct = None
    for i,(attrs,otext) in enumerate(re.findall(r'<button[^>]*class="q-opt"([^>]*)>(.*?)</button>', html, re.S)):
        otext = re.sub('<[^>]+>','',otext).strip()
        otext = unescape(otext).strip()
        opts.append(otext)
        if 'data-correct' in attrs:
            correct = i + 1

    image_url = ''
    image_local = ''
    if qobj:
        image_url = (qobj.get('image') or '').strip()
    if not image_url:
        m3 = re.search(r'<img[^>]+src="(/assets/pdd/[^"]+)"', html)
        if m3:
            image_url = BASE + m3.group(1)
    if image_url:
        if image_url.startswith('/'):
            image_url = BASE + image_url
        ext = os.path.splitext(image_url.split('?')[0])[1] or '.webp'
        fname = f"{number}{ext}" if number else os.path.basename(image_url.split('?')[0])
        image_local = f"images/{fname}"

    category = ''
    if qobj:
        about = qobj.get('about') or {}
        if isinstance(about, dict):
            category = (about.get('name') or '').strip()

    return {
        'number': number,
        'text': text,
        'options': opts,
        'correct_option': correct,
        'image': image_local,
        'image_url': image_url,
        'explanation': '',
        'category': category,
        'source_url': url,
    }

def load_progress():
    if os.path.exists(PROGRESS_JSON):
        with open(PROGRESS_JSON,'r',encoding='utf-8') as f:
            return json.load(f)
    if os.path.exists(OUT_JSON):
        with open(OUT_JSON,'r',encoding='utf-8') as f:
            data=json.load(f)
        qs=data.get('questions',[])
        return {'done_numbers':[q['number'] for q in qs], 'questions':qs, 'errors':[]}
    return {'done_numbers':[], 'questions':[], 'errors':[]}

def save_progress(prog):
    tmp = PROGRESS_JSON + '.tmp'
    with open(tmp,'w',encoding='utf-8') as f:
        json.dump(prog, f, ensure_ascii=False)
    os.replace(tmp, PROGRESS_JSON)

def write_outputs(questions, errors, uniq_count):
    nums = [q['number'] for q in questions if q.get('number') is not None]
    missing_nums = sorted(set(range(1, max(nums)+1)) - set(nums)) if nums else []
    dup_nums = sorted({n for n in nums if nums.count(n) > 1})
    no_correct = [q['number'] for q in questions if not q.get('correct_option')]
    no_text = [q['number'] for q in questions if not q.get('text')]
    no_opts = [q['number'] for q in questions if len(q.get('options',[])) < 2]
    with_img = [q for q in questions if q.get('image') and os.path.exists(q['image'])]
    no_img_local = [q['number'] for q in questions if q.get('image_url') and not (q.get('image') and os.path.exists(q['image']))]
    report = {
        'source': SITEMAP,
        'source_site': BASE,
        'note': 'Open public source. 1280 question pages found on pddtest.uz (numbers 1-1280). No explanations on source pages. Uzbek per-question structured text not available on source.',
        'scraped_at': time.strftime('%Y-%m-%d %H:%M:%S'),
        'total_urls': uniq_count,
        'total_questions': len(questions),
        'unique_numbers': len(set(nums)),
        'min_number': min(nums) if nums else None,
        'max_number': max(nums) if nums else None,
        'missing_numbers': missing_nums,
        'duplicate_numbers': dup_nums,
        'questions_without_correct_answer': no_correct,
        'questions_without_text': no_text,
        'questions_with_less_than_2_options': no_opts,
        'questions_with_local_image': len(with_img),
        'questions_with_missing_local_image': no_img_local,
        'errors': errors,
    }
    out = {
        'meta': {
            'source': BASE + '/voprosy/',
            'source_name': 'pddtest.uz (open public source)',
            'language': 'ru',
            'scraped_at': report['scraped_at'],
            'count': len(questions),
            'note': report['note']
        },
        'questions': sorted(questions, key=lambda q: (q.get('number') or 10**9))
    }
    with open(OUT_JSON, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    with open(REPORT_JSON, 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    return report

def main():
    print('Fetching sitemap...')
    sm = fetch(SITEMAP)
    urls = re.findall(r'<loc>([^<]+)</loc>', sm)
    q_urls = [u for u in urls if re.search(r'/voprosy/[^/]+/\d+-', u)]
    seen=set(); uniq=[]
    for u in q_urls:
        if u in seen: continue
        seen.add(u); uniq.append(u)
    def numkey(u):
        m=re.search(r'/(\d+)-', u); return int(m.group(1)) if m else 999999
    uniq.sort(key=numkey)
    print(f'Found {len(uniq)} question URLs')

    prog = load_progress()
    done = set(prog.get('done_numbers', []))
    questions = prog.get('questions', [])
    errors = prog.get('errors', [])
    print(f'Resuming: already have {len(done)} questions')

    for i,u in enumerate(uniq,1):
        m=re.search(r'/(\d+)-', u)
        num=int(m.group(1)) if m else None
        if num in done:
            continue
        try:
            html = fetch(u)
            q = parse_question_page(u, html)
            if q.get('image_url') and q.get('image'):
                local_path = q['image']
                if not os.path.exists(local_path):
                    try:
                        img_data = fetch(q['image_url'], binary=True)
                        with open(local_path, 'wb') as f:
                            f.write(img_data)
                    except Exception as e:
                        print(f'  IMG ERR {q.get("number")}: {e}')
                        q['image'] = ''
            questions.append(q)
            done.add(num)
            if len(questions) % 25 == 0:
                prog = {'done_numbers': sorted(list(done)), 'questions': questions, 'errors': errors}
                save_progress(prog)
                print(f'  {len(done)}/{len(uniq)} done')
        except Exception as e:
            print(f'ERR {u}: {e}')
            errors.append({'url':u,'error':str(e)})
        time.sleep(0.05)

    report = write_outputs(questions, errors, len(uniq))
    # final progress save
    prog = {'done_numbers': sorted(list(done)), 'questions': questions, 'errors': errors}
    save_progress(prog)
    print('\n=== REPORT ===')
    print(json.dumps(report, ensure_ascii=False, indent=2))

if __name__ == '__main__':
    main()
