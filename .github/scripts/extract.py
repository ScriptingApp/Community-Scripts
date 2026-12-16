"""Build a read-only source browser from public, root-level Scripting packages."""
import json
import re
import stat
import sys
import unicodedata
from pathlib import Path
from urllib.parse import quote
from zipfile import ZipFile

MIB = 1024 * 1024
TEXT = set('ts tsx js jsx mjs cjs py json html css md txt xml yaml yml metal swift sh sql vue toml ini'.split())
BASE = 'https://github.com/ScriptingApp/Community-Scripts/raw/refs/heads/main/'


def key(name):
    return unicodedata.normalize('NFC', name).casefold()


def validate(name):
    if (not name or name in ('.', '..') or key(name).rstrip(' .') in
            {'.git', '.github', '.gitmodules', '.gitattributes', '.gitignore'} or
            any(c in '/\\:' or unicodedata.category(c) in ('Cc', 'Cf') for c in name)):
        raise ValueError('unsafe path component')


def extract(package, dest, remaining):
    with ZipFile(package) as z:
        members = z.infolist()
        if len(members) > 4096 or sum(i.file_size for i in members) > 256 * MIB:
            raise ValueError('archive limit exceeded')
        seen, files, skipped = {}, {}, []
        for info in members:
            name = info.filename.removesuffix('/')
            parts = name.split('/')
            if info.orig_filename != info.filename or len(parts) > 32:
                raise ValueError('invalid member')
            for i, part in enumerate(parts):
                validate(part)
                prefix = '/'.join(parts[:i + 1])
                if seen.setdefault(key(prefix), prefix) != prefix:
                    raise ValueError('case or Unicode conflict')
            kind = stat.S_IFMT(info.external_attr >> 16)
            if info.flag_bits & 1 or kind not in (0, stat.S_IFREG, stat.S_IFDIR):
                raise ValueError('encrypted or special entry')
            if info.is_dir():
                continue
            if name in files or info.file_size > 128 * MIB:
                raise ValueError('duplicate or oversized file')
            files[name] = info
        roots = [n for n in files if n == 'script.json' or (n.count('/') == 1 and n.endswith('/script.json'))]
        if 'script.json' in files:
            prefix = ''
        elif len(roots) == 1:
            prefix = roots[0][:-len('script.json')]
        else:
            raise ValueError('missing or ambiguous script.json')
        meta = files[prefix + 'script.json']
        if meta.file_size > MIB:
            raise ValueError('oversized script.json')
        data = json.loads(z.read(meta))
        if not isinstance(data, dict) or any(data.get(k) for k in ('protected', 'isProtected', 'encrypted', 'isEncrypted')):
            raise ValueError('invalid or protected project')
        used = 0
        for name, info in sorted(files.items()):
            if not name.startswith(prefix):
                raise ValueError('extra top-level files')
            rel = name[len(prefix):]
            if Path(rel).suffix.lower()[1:] not in TEXT or info.file_size > 4 * MIB:
                skipped.append([rel, info.file_size])
                continue
            used += info.file_size
            if used > min(remaining, 32 * MIB):
                raise ValueError('source budget exceeded')
            b = z.read(info)
            try:
                b.decode('utf-8')
            except UnicodeDecodeError:
                skipped.append([rel, info.file_size])
                continue
            if b'\0' in b:
                skipped.append([rel, info.file_size])
                continue
            out = dest / rel
            out.parent.mkdir(parents=True, exist_ok=True)
            with out.open('xb') as handle:
                handle.write(b)
        return used, skipped


def build(root, output):
    output.mkdir(exist_ok=False)
    lines = ['<!-- managed: community-sources-v1 -->', '', '# 社区脚本源码', '', '由原始投稿自动生成，仅供浏览，不代表安全审查。二进制、非 UTF-8、超过 4 MiB 的文件等不在此展开，请从原包导入。', '',
             '| 脚本 | 源码 | 原包 | 导入 | 未展开文件数 |', '|---|---|---|---|---:|']
    names = {'readme.md', '_omitted.json'}
    omitted = {}
    remaining = 128 * MIB
    for p in sorted(root.glob('*.scripting')):
        slug = p.stem
        validate(slug)
        if p.is_symlink() or not p.is_file() or key(slug) in names or p.stat().st_size > 100 * MIB:
            raise ValueError('invalid package name, size or collision')
        names.add(key(slug))
        try:
            used, skipped = extract(p, output / slug, remaining)
        except Exception as e:
            raise ValueError(f'Invalid package: {slug}') from e
        remaining -= used
        if skipped:
            omitted[slug] = skipped
        url = BASE + quote(p.name)
        link = 'https://scripting.fun/import_scripts?urls=' + quote(json.dumps([url]), safe='')
        label = re.sub(r'([^\w ])', lambda m: f'&#{ord(m[0])};', slug)
        lines.append(f'| {label} | [查看](./{quote(slug)}/) | [下载]({url}) | [导入]({link}) | {len(skipped)} |')
    lines.extend(['', '[未展开文件清单（路径、字节数）](./_omitted.json)', ''])
    (output / 'README.md').write_text('\n'.join(lines), encoding='utf-8')
    (output / '_omitted.json').write_text(json.dumps(omitted, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(names)-2} packages; {128*MIB-remaining} source bytes')


if __name__ == '__main__':
    build(Path.cwd(), Path(sys.argv[1]))
