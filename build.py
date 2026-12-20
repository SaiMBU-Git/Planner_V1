import re, base64, os, subprocess, sys, datetime
ROOT = os.path.dirname(os.path.abspath(__file__))
NM = os.path.join(ROOT, 'node_modules')
SRC = os.path.join(ROOT, 'src')
ORDER = ['core.js', 'health.js', 'home.js', 'log.js', 'finance.js', 'payments.js', 'projects.js', 'checkin.js', 'summary.js', 'settings.js']
js = '\n'.join(open(os.path.join(SRC, f), encoding='utf-8').read() for f in ORDER)
css = open(os.path.join(SRC, 'style.css'), encoding='utf-8').read()
build = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
js = "const BUILD='" + build + "';\n" + js

# icons: find names used in source
tcss = open(NM + '/@tabler/icons-webfont/dist/tabler-icons.css', encoding='utf-8').read()
cmap = dict(re.findall(r'\.ti-([a-z0-9-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"', tcss))
words = set(re.findall(r"[a-z0-9]+(?:-[a-z0-9]+)*", js))
used = sorted(n for n in cmap if n in words)
cps = ','.join('U+' + cmap[n].upper() for n in used)
tmp = '/tmp/icons-sub.woff2'
subprocess.run([sys.executable, '-m', 'fontTools.subset', NM + '/@tabler/icons-webfont/dist/fonts/tabler-icons.ttf',
                '--unicodes=' + cps, '--flavor=woff2', '--output-file=' + tmp, '--no-hinting'], check=True)
ib64 = base64.b64encode(open(tmp, 'rb').read()).decode()
def f64(p): return base64.b64encode(open(p, 'rb').read()).decode()
n400 = f64(NM + '/@fontsource/nunito/files/nunito-latin-400-normal.woff2')
n600 = f64(NM + '/@fontsource/nunito/files/nunito-latin-600-normal.woff2')
fonts = (f"@font-face{{font-family:Nunito;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{n400}) format('woff2')}}\n"
         f"@font-face{{font-family:Nunito;font-weight:600;font-display:swap;src:url(data:font/woff2;base64,{n600}) format('woff2')}}\n"
         f"@font-face{{font-family:tabler-icons;font-display:block;src:url(data:font/woff2;base64,{ib64}) format('woff2')}}\n"
         ".ti{font-family:tabler-icons!important;speak:none;font-style:normal;font-weight:normal;font-variant:normal;text-transform:none;line-height:1;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;vertical-align:-0.12em}\n"
         + ''.join(f'.ti-{n}:before{{content:"\\{cmap[n]}"}}' for n in used) + '\n')
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#7C6CD8">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; connect-src 'self' https://geocoding-api.open-meteo.com https://api.open-meteo.com https://freehoroscopeapi.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<title>Planner</title>
<style>{fonts}{css}</style></head>
<body><div class="side" id="side"></div><main class="app" id="app"></main><nav class="nav" id="nav" aria-label="Main"></nav><div class="print" id="print"></div>
<script>{js}</script>
<script>if('serviceWorker' in navigator&&location.protocol==='https:'&&!(window.claude&&window.claude.use)){{navigator.serviceWorker.register('sw.js').catch(function(){{}})}}</script></body></html>'''
out = os.path.join(ROOT, 'index.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
sw = open(os.path.join(ROOT, 'sw.template.js'), encoding='utf-8').read().replace('__BUILD__', build.replace(' ', '_').replace(':', ''))
open(os.path.join(ROOT, 'sw.js'), 'w', encoding='utf-8').write(sw)
missing = sorted(set(re.findall(r"ic\('([a-z0-9-]+)'\)", js)) - set(cmap))
print('icons used:', len(used), 'missing:', missing, 'size KB:', round(len(html) / 1024))
