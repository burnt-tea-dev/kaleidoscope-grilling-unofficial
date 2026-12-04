#!/usr/bin/env python3
"""Materialize the data modules needed by tests and pack exports."""
import json
from pathlib import Path

import build_grilling_guide as guide
from build_projectile_dodge_liquid_catalog import build as render_liquid_catalog
from build_secret_visual_catalog import render_slot_catalog

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = guide.BP.relative_to(ROOT) / 'scripts'
FREEZE_ROWS = "function freeze(v){if(v&&typeof v==='object'){for(const child of Object.values(v))freeze(child);Object.freeze(v)}return v}\n"


def render_ground_catalog(root):
    diagnostics = guide.load(root / 'tests/legacy/fixtures/projectile-dodge-ground-diagnostics.json')
    rows = [{key: value for key, value in row.items() if key not in ('sourceSets', 'identityKind')}
            for row in diagnostics['PROJECTILE_DODGE_GROUND_SOURCE_ROWS']]
    data = json.dumps(rows, separators=(',', ':'))
    return ('// Generated owned source facts; no default native solidity or gameplay admission.\n'
            '// Source: development/gameplay_core/fixtures/java-projectile-dodge-ground-160.json\n'
            + FREEZE_ROWS + 'export const PROJECTILE_DODGE_GROUND_ROWS=freeze(JSON.parse('
            + json.dumps(data) + '));\n')


def render_owned_ground_catalog(root):
    rows = guide.load(root / 'data/bedrock/projectile-dodge-owned-ground.json')
    return ('// Canonical owned-block motion facts; the historical producer was retired in T2.7.\n'
            '// Keep native state domains with their block definitions. Motion facts remain\n'
            '// derived author-source/property evidence, not observed collision equivalence.\n'
            + FREEZE_ROWS + 'export const PROJECTILE_DODGE_OWNED_GROUND_ROWS=freeze('
            + json.dumps(rows, separators=(',', ':')) + ');\n')


def render_placed_visual_data(root):
    colors = guide.load(root / 'data/bedrock/placed-ingredient-colors.json')
    seasoning = guide.load(root / 'data/java/seasoning_colors.json')
    colors.update({item: row['rgb'] for item, row in seasoning['ingredients'].items()})
    tint_values = sorted({*seasoning['parameters']['fallback'], *(color for pair in colors.values() for color in pair)})
    tint_index = {color: index for index, color in enumerate(tint_values)}
    return ('export const INGREDIENT_COLORS=Object.freeze('
            + json.dumps(colors, ensure_ascii=False, sort_keys=True) + ');\n'
            'export const PLACED_TINT_INDEX=Object.freeze('
            + json.dumps(tint_index, sort_keys=True) + ');\n')


def generate(root=ROOT):
    root = root.resolve()
    source = guide.load(root / guide.SOURCE.relative_to(ROOT))
    guide.validate_source(source, root)
    modules = {
        'guide/payload.js': guide.render_payload(guide.encode_messages(guide.build_payload(source), root)),
        'projectile_dodge_ground_catalog.js': render_ground_catalog(root),
        'projectile_dodge_liquid_catalog.js': render_liquid_catalog(root),
        'projectile_dodge_owned_ground_catalog.js': render_owned_ground_catalog(root),
        'secret_visual_catalog.js': render_slot_catalog(root),
        'presentation/placed_visual_data.js': render_placed_visual_data(root),
    }
    for name, content in modules.items():
        path = root / SCRIPTS / name
        if path.resolve() != path:
            raise ValueError(f'Generated runtime path cannot be redirected: {path}')
        data = content.encode('utf-8')
        if not path.is_file() or path.read_bytes() != data:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
    return {(SCRIPTS / name).as_posix() for name in modules}


if __name__ == '__main__':
    print(f'Prepared {len(generate())} generated runtime modules')
