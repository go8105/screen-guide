"""Validate public files and build the Windows beta ZIP. No credentials or registry access."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import hashlib
import json
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'extension/manifest.json').read_text(encoding='utf-8'))
assert manifest['version'] == '0.4.0'
assert manifest['permissions'] == ['activeTab', 'scripting', 'storage']
assert manifest['optional_permissions'] == ['nativeMessaging']
assert not manifest.get('host_permissions') and not manifest.get('content_scripts')
assert (root / 'agent/ScreenGuide.exe').is_file(), 'Run build-native.cmd first'

excluded = {'.git', '__pycache__', 'dist', 'work'}
files = [p for p in sorted(root.rglob('*')) if p.is_file() and not excluded.intersection(p.relative_to(root).parts) and p.name != 'com.screen_guide.bridge.json' and p.suffix not in ('.pyc', '.zip')]
secret = re.compile(r'(?:sk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{25,}|gh[pousr]_[A-Za-z0-9]{20,}|AIza[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)')
for file in files:
    assert not file.name.startswith('.env'), 'Environment file cannot be published'
    if file.suffix not in ('.exe', '.png'):
        text = file.read_text(encoding='utf-8')
        assert not secret.search(text), f'Potential secret in {file.relative_to(root)}'
        assert not re.search(r'[A-Z]:\\(?:Users|fems)\\', text), f'Private workspace path in {file.relative_to(root)}'
        if file.suffix == '.json':
            json.loads(text)

class Links(HTMLParser):
    def __init__(self, page):
        super().__init__(); self.page = page
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('src', 'href') and value:
                url = urlsplit(value)
                if not url.scheme and url.path:
                    assert (self.page.parent / unquote(url.path)).is_file(), (self.page.name, value)
for page in root.rglob('*.html'):
    Links(page).feed(page.read_text(encoding='utf-8'))
for page in root.rglob('*.md'):
    for value in re.findall(r'\[[^\]]+\]\(([^ )]+)\)', page.read_text(encoding='utf-8')):
        url = urlsplit(value)
        if not url.scheme and url.path:
            assert (page.parent / unquote(url.path)).exists(), (page.name, value)

destination = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / 'dist'
destination.mkdir(parents=True, exist_ok=True)
archive_path = destination / 'screen-guide-v0.4.0-preview.4-windows.zip'
checksums = ''.join(hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + p.relative_to(root).as_posix() + '\n' for p in files)
with zipfile.ZipFile(archive_path, 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, Path('screen-guide') / file.relative_to(root))
    archive.writestr('screen-guide/SHA256SUMS.txt', checksums)
with zipfile.ZipFile(archive_path) as archive:
    assert archive.testzip() is None
    assert not any('/.git/' in name or name.endswith('com.screen_guide.bridge.json') for name in archive.namelist())
digest = hashlib.sha256(archive_path.read_bytes()).hexdigest()
(destination / (archive_path.name + '.sha256')).write_text(digest + '  ' + archive_path.name + '\n', encoding='utf-8')
print('PASS: public-file audit, JSON, links, manifest permissions, ZIP integrity and SHA-256')
print(f'{archive_path.name}: {archive_path.stat().st_size:,} bytes, {len(files) + 1} files')
