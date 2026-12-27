#!/usr/bin/env python3
"""Publish the Nov 2026 redesign: turns the approved previews into the live pages.

  python3 scripts/build_zoom_service_previews.py   # rebuild previews first
  python3 scripts/publish_live.py                  # writes index.html, the 5 service pages, css/ and js/ assets
  python3 scripts/build_field_notes.py             # refills Field Notes blocks (homepage + Further reading)

Edit copy in preview/index.html (homepage) or scripts/build_zoom_service_previews.py (service pages),
check the preview, then run the three commands above. Never hand-edit the live files.
"""
import json, os, re, shutil, html as H

ASSETS = {'preview/zoom.css': 'css/zoom.css', 'preview/svc.css': 'css/svc.css', 'preview/zoom.js': 'js/zoom.js',
          'preview/svc.js': 'js/svc.js', 'preview/svdemo.js': 'js/svdemo.js', 'preview/bp.js': 'js/bp.js',
          'preview/tour.css': 'css/tour.css', 'preview/tour.js': 'js/tour.js', 'preview/home-os.css': 'css/home-os.css'}
VER = '2026-12-27a'
SLUGS = ['operating-system', 'concierge-ops', 'fractional-operations-director', 'growth-marketing', 'buying-a-retreat']
UMAMI = ('<script defer src="https://cloud.umami.is/script.js" data-website-id="cfc183e2-a82d-4efb-9e96-f9599b56f316" '
         'data-domains="retreatblueprintco.com"></script>')
AUD = 'Retreat centers, eco-lodges, boutique hotels and resorts'

SEO = {
 'operating-system': dict(name='Custom Operating System',
    title='Custom Operating System for Retreats &amp; Boutique Hotels',
    desc='Bookings, guests, team and money in one system for your retreat center, eco-lodge, boutique hotel or resort. Built in 45 days, running by day 90. Start with a $97 mock-up.',
    stype='Custom hospitality operating system: bookings, guest journey, team operations and finances'),
 'foundation-sprint': dict(name='Foundation Sprint',
    title='Retreat Booking, Payments &amp; SOPs Setup · Foundation Sprint',
    desc='Set up bookings, payments, numbers, guest communication and SOPs for your retreat, eco-lodge or boutique hotel. Build your own quote from $100.',
    stype='Hospitality systems setup: booking, payments, guest communication and SOPs'),
 'concierge-ops': dict(name='Concierge Ops',
    title='Retreat &amp; Boutique Hotel Booking Management · Concierge Ops',
    desc='A dedicated team handles inquiries, guests, coordination and invoices in your voice and your guests&#x27; language. Replies within 2 business hours. From $250/month.',
    stype='Reservations, guest communication and back-office management'),
 'fractional-operations-director': dict(name='Fractional Retreat Operations Director',
    title='Fractional COO for Retreats &amp; Boutique Hotels',
    desc='Monthly numbers you can trust (occupancy, ADR, cost per room, cash flow) turned into decisions. Senior leadership, no full-time hire. From $1,800/month.',
    stype='Fractional operations leadership (fractional COO) for boutique wellness hospitality'),
 'growth-marketing': dict(name='Growth Marketing',
    title='Marketing for Retreats &amp; Boutique Hotels · Growth Marketing',
    desc='Strategy, content and outreach so the right guests find your retreat, eco-lodge or boutique hotel, trust it and book. From $500/month.',
    stype='Hospitality marketing: positioning, content, social media and outreach'),
 'buying-a-retreat': dict(name='Pre-Purchase Operations Review',
    title='Buying a Retreat or Boutique Hotel? Pre-Purchase Review',
    desc='Buying a retreat, eco-lodge or boutique hotel? An independent operations review before you sign, plus a 90-day plan for your first season.',
    stype='Pre-purchase operations due diligence for retreat and boutique hospitality properties'),
}


def common(s):
    s = s.replace('<meta name="robots" content="noindex, nofollow">\n', '').replace('<meta name="robots" content="noindex, nofollow">', '')
    for a, b in ASSETS.items():
        s = re.sub(re.escape(a) + r'\?v=[\w.-]+', b + '?v=' + VER, s)
    s = re.sub(r'href="/preview/svc/([a-z-]+)\.html', r'href="/\1', s)
    s = s.replace('/preview/demo.html', '/demo.html')
    s = s.replace('href="/preview/#', 'href="/#').replace('href="/preview/"', 'href="/"').replace('href="/preview/index.html', 'href="/')
    if 'cloud.umami.is' not in s:
        s = s.replace('</head>', UMAMI + '\n</head>', 1)
    assert '/preview/' not in s.replace('/preview/phone', ''), 'preview link left in page'
    return s


def meta(s, name, val, prop=False):
    attr = 'property' if prop else 'name'
    pat = rf'<meta {attr}="{re.escape(name)}" content="[^"]*">'
    tag = f'<meta {attr}="{name}" content="{val}">'
    return re.sub(pat, lambda m: tag, s, count=1) if re.search(pat, s) else s.replace('</head>', tag + '\n</head>', 1)


def faq_items(slug):
    path = f'content/faq/{slug}.html'
    if not os.path.exists(path): path = f'content/{slug}.html'  # the operating system page keeps its FAQ in its body file
    src = open(path, encoding='utf-8').read()
    out = []
    for d in re.findall(r'<details.*?</details>', src, re.S):
        q = re.search(r'<summary[^>]*>(.*?)</summary>', d, re.S)
        a = re.sub(r'<summary.*?</summary>', '', d, flags=re.S)
        clean = lambda x: re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()
        if q: out.append((clean(q.group(1)), clean(a)))
    return out


def service(slug):
    s = open(f'preview/svc/{slug}.html', encoding='utf-8').read()
    m = SEO[slug]; url = f'https://retreatblueprintco.com/{slug}'
    s = re.sub(r'<title>.*?</title>', f'<title>{m["title"]}</title>', s, count=1, flags=re.S)
    for n, v in [('description', m['desc']), ('twitter:title', m['title']), ('twitter:description', m['desc'])]:
        s = meta(s, n, v)
    for n, v in [('og:title', m['title']), ('og:description', m['desc']), ('og:url', url)]:
        s = meta(s, n, v, prop=True)
    s = s.replace('</head>', f'<link rel="canonical" href="{url}">\n</head>', 1)
    svc = {'@type': 'Service', 'name': m['name'], 'serviceType': m['stype'], 'description': H.unescape(m['desc']), 'url': url,
           'provider': {'@type': 'ProfessionalService', '@id': 'https://retreatblueprintco.com/#business', 'name': 'Retreat Blueprint Co.'},
           'areaServed': [{'@type': 'Place', 'name': 'Worldwide'}] + [{'@type': 'Country', 'name': c} for c in ('Costa Rica', 'Panama', 'Nicaragua', 'Guatemala')],
           'audience': {'@type': 'Audience', 'audienceType': AUD}}
    faq = {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq_items(slug)]}
    ld = {'@context': 'https://schema.org', '@graph': [svc, faq]}
    s = s.replace('</head>', '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n</head>', 1)
    # service pages: Home goes to the homepage (the homepage's own link only scrolls to the top)
    s = s.replace('<a href="/#top" class="nav-link" aria-current="page" onclick="window.scrollTo({top:0,behavior:\'smooth\'});return false;">Home', '<a href="/" class="nav-link">Home')
    s = common(s)
    open(f'{slug}.html', 'w', encoding='utf-8').write(s)
    print('published', slug + '.html')


# Dec 2026 trial: retired pages become redirects (the old pages are kept in git tag site-before-os-trial)
RETIRED = {'foundation-sprint': '/operating-system'}

def redirects():
    for old, new in RETIRED.items():
        url = 'https://retreatblueprintco.com' + new
        open(f'{old}.html', 'w', encoding='utf-8').write(
            f'<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Moved · Retreat Blueprint Co.</title>'
            f'<link rel="canonical" href="{url}"><meta http-equiv="refresh" content="0; url={new}">'
            f'<script>location.replace("{new}"+location.hash)</script></head><body><p>This page has moved: <a href="{new}">{url}</a></p></body></html>\n')
        print('redirect', old + '.html', '->', new)


def demo():
    s = open('preview/demo.html', encoding='utf-8').read()
    assert 'noindex' in s and 'Client setup' not in s
    open('demo.html', 'w', encoding='utf-8').write(s)
    print('published demo.html (noindex)')


def sitemap():
    s = open('sitemap.xml', encoding='utf-8').read()
    for old, new in RETIRED.items():
        s = s.replace(f'<loc>https://retreatblueprintco.com/{old}</loc>', f'<loc>https://retreatblueprintco.com{new}</loc>')
    open('sitemap.xml', 'w', encoding='utf-8').write(s)


def home():
    s = open('preview/index.html', encoding='utf-8').read()
    s = common(s)
    open('index.html', 'w', encoding='utf-8').write(s)
    print('published index.html')


if __name__ == '__main__':
    for a, b in ASSETS.items():
        shutil.copyfile(a, b)
    home()
    for slug in SLUGS:
        service(slug)
    redirects(); demo(); sitemap()
