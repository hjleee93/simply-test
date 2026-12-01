"""Extract the 60 existing illustrations without resizing or redrawing source pixels.

Usage: python3 scripts/split-saju-atlas.py ORIGINAL_PNG OUTPUT_DIRECTORY
Requires Pillow. Bounds, dimensions and source hash are versioned in the repository.
"""
import hashlib
import json
from pathlib import Path
import sys
import zipfile
from PIL import Image

source, destination = Path(sys.argv[1]), Path(sys.argv[2])
layout = json.loads((Path(__file__).resolve().parents[1] / 'src/lib/saju/atlas-bounds.json').read_text())
assert hashlib.sha256(source.read_bytes()).hexdigest() == layout['sha256'], 'Unexpected source image'
original = Image.open(source).convert('RGB')
assert original.size == (layout['width'], layout['height'])
assert len(layout['bounds']) == 60
destination.mkdir(parents=True, exist_ok=True)
manifest = []
for index, (x, y, width, height) in enumerate(layout['bounds']):
    crop = original.crop((x, y, x + width, y + height))
    name = f'saju-{index + 1:02}.webp'
    output = destination / name
    crop.save(output, 'WEBP', lossless=True, method=6)
    # Reopen to check exact pixels, rather than silently upscale a low-resolution concept.
    assert Image.open(output).convert('RGB').tobytes() == crop.tobytes()
    manifest.append({'index': index, 'file': name, 'source_bounds': [x, y, width, height],
                     'sha256': hashlib.sha256(output.read_bytes()).hexdigest()})
(destination / 'manifest.json').write_text(json.dumps({'source_sha256': layout['sha256'], 'images': manifest}, indent=2))
with zipfile.ZipFile(destination.with_suffix('.zip'), 'w', zipfile.ZIP_DEFLATED) as archive:
    for item in sorted(destination.iterdir()):
        archive.write(item, item.name)
print(json.dumps({'count': len(manifest), 'directory': str(destination), 'archive': str(destination.with_suffix('.zip'))}))
