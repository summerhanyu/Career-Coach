# 生成 index.html：把 site/src.html 里用到的字缩成子集，内嵌四款字体（霞鹜文楷 LXGW WenKai、Poppins Light、Long Cang、Playpen Sans，均为 SIL OFL 1.1）。
# 用法：在仓库根目录运行 python3 site/build.py；需要 pip install fonttools brotli，并把四个字体文件放到下面写的路径（或改路径）。
# 字体下载：LXGW WenKai https://github.com/lxgw/LxgwWenKai/releases ；Poppins https://github.com/google/fonts/tree/main/ofl/poppins 。字体文件不进仓库。
import base64, io, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont
src = open(sys.argv[1] if len(sys.argv)>1 else 'site/src.html', encoding='utf-8').read()
chars = set(src) | set("0123456789")
def sub(path, text, features=('*',)):
    f = TTFont(path)
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = list(features); opt.name_IDs = ['*']; opt.notdef_outline = True
    s = subset.Subsetter(opt); s.populate(text=text); s.subset(f)
    b = io.BytesIO(); f.flavor = 'woff2'; f.save(b); return b.getvalue()
wk = sub('site/fonts/LXGWWenKai-Regular.ttf', ''.join(sorted(c for c in chars if ord(c) > 32)))
pop = sub('site/fonts/Poppins-Light.ttf', ''.join(chr(c) for c in range(32,127)) + '–·')
# 背景大字：长藏体 Long Cang（主题汉字）、Playpen Sans ExtraLight（主题英文），均为 SIL OFL 1.1，可从 npm 的 @fontsource/long-cang、@fontsource/playpen-sans 取 woff2
import re as _re
_k = ''.join(sorted(set(_re.search(r'TERMS = "([^"]+)"', src).group(1)) - {' '}))
_pp = ''.join(_re.findall(r'font-family="PP[^>]*>([^<$]+)<', src)) + ''.join(_re.findall(r':\s*"([^"]+)"', _re.search(r'TERM_EN = \{(.*?)\};', src, _re.S).group(1)))
_e = ''.join(sorted(set(_pp))) or 'a'  # 只截插画里用到的字母（含节气英文名）
lc = sub('site/fonts/long-cang-chinese-simplified-400-normal.woff2', _k)
pp = sub('site/fonts/playpen-sans-latin-200-normal.woff2', _e, ('kern',))
out = src.replace('__WK__', base64.b64encode(wk).decode()).replace('__POP__', base64.b64encode(pop).decode()).replace('__LC__', base64.b64encode(lc).decode()).replace('__PP__', base64.b64encode(pp).decode())
open('index.html', 'w', encoding='utf-8').write(out)
print('wk', len(wk)//1024, 'KB; pop', len(pop)//1024, 'KB; page', len(out.encode())//1024, 'KB')
