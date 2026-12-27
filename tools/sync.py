#!/usr/bin/env python3
"""مزامنة رابط العميل من منصة DEEP Stage. المنصة هي المرجع دائمًا.

الملفات المدخلة هي نواتج db_list (as_file) لكل مجموعة، ومجموعة فاضية تنكتب "-".
  python3 -I tools/sync.py platform <data.json> <ملف الناتج>
      يجهّز وثيقة fol/<الحملة> في المنصة: آخر قراءة لعدد متابعين كل مؤثر
  python3 -I tools/sync.py site <data.json> <مجلد img> <lists> <inf> <photos> <cres> <cpage> <camp> <del>
      يخلي data.json مطابق للمنصة. يطبع NEED_PHOTO للصور اللي لازم تنزل أولًا، وما يحفظ لين تكتمل
"""
import json, os, re, sys, time

LID = 'l1798018437242'
RKEYS = ['st', 'views', 'reach', 'likes', 'comments', 'shares', 'saves', 'clicks', 'codes', 'link', 'note', 'date', 'at', 'vlog']
CPKEYS = ['title', 'eyebrow', 'endT', 'endP', 'btn', 'link', 'logoPos', 'accent', 'gorder', 'group']
now = int(time.time() * 1000)


def load(p):
    o = {}
    if p == '-':
        return o
    for line in open(p, encoding='utf-8'):
        try:
            x = json.loads(line)
        except ValueError:
            continue
        if isinstance(x, dict) and 'id' in x and isinstance(x.get('data'), dict):
            o[x['id']] = x
    return o


size = lambda f: 'غير معروف' if not f else 'نانو' if f < 1e4 else 'مايكرو' if f < 1e5 else 'ماكرو' if f < 1e6 else 'ميغا'
# نفس تصحيح الهمزات اللي تعرضه المنصة
HZ = {"ام": "أم", "ابو": "أبو", "امل": "أمل", "اسماء": "أسماء", "اريج": "أريج", "اثير": "أثير", "احمد": "أحمد", "ابراهيم": "إبراهيم", "اخبار": "أخبار", "اماكن": "أماكن", "افكار": "أفكار", "اروى": "أروى", "امجاد": "أمجاد", "ايمان": "إيمان", "اريام": "أريام", "انس": "أنس", "ارجوان": "أرجوان", "اشواق": "أشواق", "اميرة": "أميرة", "اميره": "أميره", "اسواق": "أسواق", "انمار": "أنمار", "افنان": "أفنان", "ارادة": "إرادة", "افراح": "أفراح", "اسلام": "إسلام", "اكرم": "أكرم", "اماني": "أماني", "اياد": "إياد", "اسامة": "أسامة", "اسامه": "أسامه", "ايمن": "أيمن", "اسيل": "أسيل", "اسراء": "إسراء", "اروي": "أروى", "الاء": "آلاء", "اية": "آية", "ايه": "آية", "امير": "أمير", "امين": "أمين", "اديب": "أديب", "انور": "أنور", "اسعد": "أسعد", "اصيل": "أصيل", "الاخبار": "الأخبار", "الامير": "الأمير", "الاحمد": "الأحمد"}
fixn = lambda n: re.sub('[\u0600-\u06ff]+', lambda m: HZ.get(m[0], m[0]), str(n or ''))
https = lambda u: u if isinstance(u, str) and u.startswith('https://') else ''


def platform(dp, out):
    d = json.load(open(dp, encoding='utf-8'))
    json.dump({'at': d.get('folAt', now), 'v': {r['id']: r['fol'] for r in d['res'] if r.get('fol') and r.get('folAt')},
               'b': {r['id']: r['fol0'] for r in d['res'] if r.get('fol0')}}, open(out, 'w'), separators=(',', ':'))
    print('ok', out)


def site(dp, img, *files):
    L, I, P, C, CP, CA, DEL = map(load, files)
    d = json.load(open(dp, encoding='utf-8'))
    before = json.dumps({k: d.get(k) for k in ('client', 'cp', 'inf', 'camp', 'res')}, sort_keys=True)
    if LID not in L or not I or not P:
        sys.exit('STOP: قراءة المنصة ناقصة')
    lst, cp = L[LID]['data'], CP.get(LID, {}).get('data', {})
    skip = set(DEL) | set(cp.get('hide') or [])
    ids = [i for i in dict.fromkeys(lst.get('ids') or []) if i not in skip]
    miss = [i for i in ids if i not in I]
    if miss:
        sys.exit('NEED_INF ' + ' '.join(miss))
    if len(ids) < len(d['res']) / 2:
        sys.exit('STOP: عدد المؤثرين نزل من %d إلى %d' % (len(d['res']), len(ids)))
    R, inf, res, need = {r['id']: r for r in d['res']}, [], [], []
    for i in ids:
        x, r = I[i]['data'], dict(R.get(i, {}))
        a = P.get(i, {}).get('data', {}).get('a') or ''
        if a and not re.fullmatch(r'[0-9a-f]{32}', a):
            a = ''
        if a != r.get('pa', ''):
            if a and not os.path.exists(os.path.join(img, a + '.jpg')):
                need.append(a)
            r['a'], r['pa'] = a, a
        r.setdefault('a', '')
        plats = [p for p in (x.get('plats') or [x.get('top')]) if p]
        links = {p: https(u) for p, u in (x.get('links') or {}).items() if https(u)}
        f = x.get('f') or 0
        if f and not r.get('folAt'):
            r['fol'] = f
        c = {k: v for k, v in C.get(LID + '__' + i, {}).get('data', {}).items() if k in RKEYS and v is not None}
        if 'link' in c:
            c['link'] = https(c['link'])
        for k in RKEYS:
            r.pop(k, None)
        r.update(id=i, n=fixn(x['n']), plat=plats[0] if plats else 'منصات أخرى')
        r.update(c)
        if r.get('st') not in ('done', 'late', 'no', 'wait'):
            r['st'] = 'wait'
        res.append(r)
        cat = x.get('c') or ''
        inf.append({'id': i, 'n': fixn(x['n']), 'c': '' if cat == 'غير محدد' else cat, 'city': x.get('city') or '', 'size': size(r.get('fol') or f),
                    'plats': plats, 'links': links, 'ph': r['a'], 'note': (cp.get('notes') or {}).get(i, '')})
    if need:
        print('NEED_PHOTO', *dict.fromkeys(need))
        sys.exit(3)
    d['client'] = lst.get('client') or d['client']
    d['cp'] = {**d['cp'], **{k: cp[k] for k in CPKEYS if k in cp}}
    d.update(inf=inf, res=res, camp=CA.get(LID, {}).get('data', {}))
    if json.dumps({k: d.get(k) for k in ('client', 'cp', 'inf', 'camp', 'res')}, sort_keys=True) == before:
        return print('NOCHANGE')
    d['built'] = now
    json.dump(d, open(dp, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('CHANGED', len(res))


{'platform': platform, 'site': site}[sys.argv[1]](*sys.argv[2:])
