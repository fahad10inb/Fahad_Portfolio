"""Copy case studies from D:/Interview_Prep/portfolio/content into src/content/work with frontmatter.
Strips the hidden SOURCES block and any TODO comments (those stay in the Interview_Prep originals).
   python scripts/import_content.py"""
import re, json
from pathlib import Path
SRC = Path("D:/Interview_Prep/portfolio/content"); DST = Path(__file__).resolve().parent.parent / "src/content/work"
ORDER = {"uae-startup-map": 1, "corrobo": 2, "ai-companion": 3, "receptionai": 4}
for f in SRC.glob("*.md"):
    t = f.read_text(encoding="utf-8")
    t = re.sub(r"<!--\s*SOURCES.*?-->", "", t, flags=re.S)
    t = re.sub(r"<!--\s*TODO.*?-->", "", t, flags=re.S)
    lines = t.strip().splitlines()
    title = lines[0].lstrip("# ").strip()
    rest = lines[1:]
    while rest and not rest[0].strip(): rest.pop(0)
    summary = rest.pop(0).strip()
    while rest and not rest[0].strip(): rest.pop(0)
    strip = rest.pop(0).strip().strip("`") if rest and rest[0].startswith("`") else ""
    fields = {}
    for part in strip.split(" | "):
        if ":" in part:
            k, v = part.split(":", 1); fields[k.strip().lower()] = v.strip()
        elif part.strip():
            fields.setdefault("dates", part.strip())
    fm = {"title": title, "summary": summary, "role": fields.get("role", ""), "stack": fields.get("stack", ""),
          "dates": fields.get("dates", ""), "links": fields.get("links", ""), "order": ORDER.get(f.stem, 9)}
    body = "\n".join(rest).strip() + "\n"
    out = "---\n" + "".join(f"{k}: {json.dumps(v, ensure_ascii=False)}\n" for k, v in fm.items()) + "---\n\n" + body
    (DST / f.name).write_text(out, encoding="utf-8")
    print(f.name, "|", fm["dates"], "|", len(body.split()), "words")
