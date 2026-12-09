#!/usr/bin/env python3
"""定制简历稿校验：确认定制稿相对底版只调了「定位行」和「技能行顺序」，没有新增或改动任何事实。

用法：
    python3 tools/check_draft.py <简历底版.md> <定制稿.md>

规则：
- 定制稿正文取「## 正文」标题之后的内容（没有这个标题就取全文）。
- 底版里形如「定位行（xxx）：内容」的行，定制稿里直接写「内容」即可通过。
- 形如「- **类别**：a、b、c」的技能行，与底版同类别的行比较：词项集合必须完全相同，只允许换顺序。
- 其余每一行都必须在底版里原样出现（比较时忽略【待核】标记与行尾空白）。
- 还会列出底版里有、定制稿里没有的行（疑似删改）。
退出码：0 = 通过；1 = 发现问题；2 = 用法或文件错误。
"""
import re
import sys

PENDING = "【待核】"
SKILL_RE = re.compile(r"^-\s*\*\*(.+?)\*\*\s*[：:]\s*(.+)$")
POSITION_RE = re.compile(r"^定位行（.+?）[：:]\s*(.+)$")


def norm(line: str) -> str:
    return line.replace(PENDING, "").rstrip()


def split_items(text: str) -> list:
    text = text.replace("；", "、").replace(";", "、")
    parts = re.split(r"、|,\s+|，", text)
    return sorted(p.strip() for p in parts if p.strip())


def sections(base_text: str) -> list:
    """把底版拆成语言段（中文全文 / 英文全文）；没有就整篇作为一段。"""
    chunks = re.split(r"^##\s+(?:中文全文|英文全文).*$", base_text, flags=re.M)
    if len(chunks) > 1:
        return [c.split("\n---", 1)[0] for c in chunks[1:]]
    return [base_text]


def body_of(draft_text: str) -> str:
    m = re.search(r"^##\s*正文.*$", draft_text, flags=re.M)
    return draft_text[m.end():] if m else draft_text


def analyse(base_sec: str, draft_body: str):
    base_lines = [norm(l) for l in base_sec.splitlines() if l.strip()]
    base_set = set(base_lines)
    positions = set()
    skills = {}
    for l in base_lines:
        p = POSITION_RE.match(l)
        if p:
            positions.add(p.group(1).strip())
        s = SKILL_RE.match(l)
        if s:
            skills[s.group(1).strip()] = (l, split_items(s.group(2)))

    problems = []
    used = set()
    for i, raw in enumerate(draft_body.splitlines(), 1):
        if not raw.strip():
            continue
        l = norm(raw)
        if l in base_set:
            used.add(l)
            continue
        if l.strip() in positions:
            continue
        s = SKILL_RE.match(l)
        if s and s.group(1).strip() in skills:
            base_line, base_items = skills[s.group(1).strip()]
            items = split_items(s.group(2))
            if items == base_items:
                used.add(base_line)
                continue
            added = sorted(set(items) - set(base_items))
            removed = sorted(set(base_items) - set(items))
            problems.append(f"第 {i} 行 技能行「{s.group(1)}」词项变了：新增 {added or '无'}；删去 {removed or '无'}")
            used.add(base_line)
            continue
        problems.append(f"第 {i} 行 底版里没有：{l}")

    missing = [l for l in base_lines
               if l not in used and not POSITION_RE.match(l) and not SKILL_RE.match(l)
               and not l.startswith("#")]
    return problems, missing


def main(argv) -> int:
    if len(argv) != 3:
        print(__doc__)
        return 2
    try:
        base_text = open(argv[1], encoding="utf-8").read()
        draft_text = open(argv[2], encoding="utf-8").read()
    except OSError as e:
        print(f"读取失败：{e}")
        return 2

    draft_body = body_of(draft_text)
    best = min((analyse(sec, draft_body) for sec in sections(base_text)),
               key=lambda r: len(r[0]) + len(r[1]))
    problems, missing = best

    if not problems and not missing:
        print("通过：定制稿与底版一致，只调整了定位行 / 技能行顺序。")
        return 0
    if problems:
        print(f"发现 {len(problems)} 处新增或改动：")
        for p in problems:
            print("  - " + p)
    if missing:
        print(f"底版里有、定制稿里没有的行 {len(missing)} 处（疑似删改）：")
        for m in missing:
            print("  - " + m)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
