import base64, glob, os, re, sys
root, out = sys.argv[1], sys.argv[2]
js_path = glob.glob(os.path.join(root, '_expo/static/js/web/*.js'))[0]
js = open(js_path, encoding='utf-8').read()
keep = ['DMSans_400Regular.', 'DMSans_500Medium.', 'DMSans_700Bold.', 'DMSans_800ExtraBold.', 'Fraunces_900Black_Italic.', '/assets/images/']
mime = {'.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg'}
n = 0
for path in sorted(set(re.findall(r'"(/assets/[^"]+)"', js))):
    if not any(k in path for k in keep):
        continue
    data = open(os.path.join(root, path.lstrip('/')), 'rb').read()
    uri = 'data:%s;base64,%s' % (mime[os.path.splitext(path)[1]], base64.b64encode(data).decode())
    js = js.replace('"%s"' % path, '"%s"' % uri)
    n += 1
js = js.replace('</script', '<\\/script')
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
html = re.sub(r'<script src="[^"]+" defer></script>', lambda m: '<script>' + js + '</script>', html)
html = html.replace('<link rel="icon" href="/favicon.ico"/>', '')
html = html.replace('<title>Heartbound</title>', '<title>Heartbound — The Endless Goodbye</title>\n    <style>body { background: #09090b; }</style>')
open(out, 'w', encoding='utf-8').write(html)
print('inlined', n, 'assets; size', os.path.getsize(out))
