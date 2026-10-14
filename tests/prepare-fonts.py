import sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'font-tools'))
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

root = Path(__file__).resolve().parents[1] / 'assets/fonts/final'
report = []
for source, target, axes in [
    ('cormorant.ttf', 'cormorant-500.woff2', {'wght': 500}),
    ('cormorant.ttf', 'cormorant-600.woff2', {'wght': 600}),
    ('cormorant-italic.ttf', 'cormorant-italic.woff2', {'wght': 500}),
    ('dm-sans.ttf', 'dm-sans-400.woff2', {'wght': 400, 'opsz': 18}),
    ('dm-sans.ttf', 'dm-sans-500.woff2', {'wght': 500, 'opsz': 18}),
    ('dm-sans.ttf', 'dm-sans-600.woff2', {'wght': 600, 'opsz': 18}),
]:
    font = TTFont(root / source)
    rupee = 0x20B9 in font.getBestCmap()
    font = instantiateVariableFont(font, axes, inplace=True)
    options = subset.Options()
    options.flavor = 'woff2'
    options.name_IDs = ['*']
    sub = subset.Subsetter(options=options)
    sub.populate(unicodes=list(range(0x20, 0x100)) + list(range(0x2000, 0x2070)) + [0x20B9, 0x2197, 0x2190, 0x2192])
    sub.subset(font)
    font.flavor = 'woff2'
    font.save(root / target)
    report.append({'file': target, 'axes': axes, 'rupeeInSource': rupee, 'rupeeInOutput': 0x20B9 in font.getBestCmap(), 'bytes': (root / target).stat().st_size})
print(json.dumps(report, indent=2))
(Path(__file__).parent / 'font-results.json').write_text(json.dumps(report, indent=2))
