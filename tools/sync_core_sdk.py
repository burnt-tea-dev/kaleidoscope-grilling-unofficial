"""Vendor or verify the shared SDK pinned in core-sdk.lock.json."""
import argparse
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def sdk_blob(sdk_root, commit, relative):
    return subprocess.check_output(
        ['git', '--no-replace-objects', 'cat-file', 'blob', f'{commit}:{relative}'],
        cwd=sdk_root,
    )


def pinned_files(sdk_root, lock, runtime):
    commit = lock['commit']
    manifest = sdk_blob(sdk_root, commit, 'sdk.json')
    if hashlib.sha256(manifest).hexdigest() != lock['manifest_sha256']:
        raise ValueError('Core SDK manifest differs')
    sdk = json.loads(manifest)
    if sdk['version'] != lock['version'] or sdk['files'] != lock['files']:
        raise ValueError('Core exports differ from the consumer lock')

    files = {}
    for relative, row in sdk['files'].items():
        raw = sdk_blob(sdk_root, commit, row['source'])
        if hashlib.sha256(raw).hexdigest() != row['sha256']:
            raise ValueError('Core source differs: ' + relative)
        files[runtime['BP'] / relative] = raw

    # The shared merge helper reads its locale fragment relative to its own path.
    with TemporaryDirectory() as directory:
        pinned = Path(directory)
        helper = 'tools/install_cookery.py'
        for relative in (helper, 'resources/texts/food_api.lang'):
            path = pinned / relative
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(sdk_blob(sdk_root, commit, relative))
        merge_food_locale = runpy.run_path(str(pinned / helper))['merge_food_locale']
        texts = runtime['RP'] / 'texts'
        for locale in json.loads((texts / 'languages.json').read_text()):
            path = texts / (locale + '.lang')
            files[path] = merge_food_locale(path.read_bytes())
    return files


def sync(sdk_root=None, *, write=False):
    lock = json.loads((ROOT / 'core-sdk.lock.json').read_text())
    runtime = {side: ROOT / path for side, path in
               json.loads((ROOT / 'baseline.json').read_text())['runtime'].items()}
    if sdk_root is None:
        for relative, row in lock['files'].items():
            path = runtime['BP'] / relative
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != row['sha256']:
                raise ValueError('Regenerate SDK consumer: ' + relative)
        return lock['version']

    for path, raw in pinned_files(sdk_root, lock, runtime).items():
        if path.is_file() and path.read_bytes() == raw:
            continue
        if write:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(raw)
        else:
            raise ValueError('Regenerate SDK consumer: ' + str(path.relative_to(ROOT)))
    return lock['version']


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--sdk-root', type=Path, help='Local Core clone containing the pinned commit')
    parser.add_argument('--write', action='store_true', help='Regenerate the Grilling copies')
    args = parser.parse_args()
    if args.write and args.sdk_root is None:
        parser.error('--write requires --sdk-root')
    try:
        version = sync(args.sdk_root, write=args.write)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'Core SDK: {error}\n')
    print('Core SDK ' + ('updated: ' if args.write else 'verified: ') + version)
