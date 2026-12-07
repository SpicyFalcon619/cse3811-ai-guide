"""Turn src/theory.txt into the Theory pages of the guide.

Format of the source file:

  @page id | title | eyebrow | lede     starts a page
  @q [tag | tag] question               starts a question; the lines below it are the model answer
  blank line   a new paragraph
  - text       a bullet
  T| a | b     a table row (the first row is the header)
  ! text       a note added after the answer
  ~ text       a trap added after the answer
"""
import re


def _answer(ans):
    html, notes, para, rows, bul = [], [], [], [], []

    def flush():
        if para:
            html.append("<div>" + " ".join(para) + "</div>")
            para.clear()
        if bul:
            html.append("<ul>" + "".join(f"<li>{b}</li>" for b in bul) + "</ul>")
            bul.clear()
        if rows:
            th = "".join(f"<th>{c.strip()}</th>" for c in rows[0])
            tb = "".join("<tr>" + "".join(f"<td>{c.strip()}</td>" for c in r) + "</tr>" for r in rows[1:])
            html.append(f'<div class="scroll cmp"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>')
            rows.clear()

    for line in ans.split("\n"):
        s = line.strip()
        if not s:
            flush()
        elif s.startswith("- "):
            if para or rows:
                flush()
            bul.append(s[2:])
        elif s.startswith("T|"):
            if para or bul:
                flush()
            rows.append(s[2:].split("|"))
        elif s.startswith("! "):
            flush()
            notes.append(f'<p class="note"><b class="k">ALSO SAY</b>{s[2:]}</p>')
        elif s.startswith("~ "):
            flush()
            notes.append(f'<p class="trap"><b class="k">TRAP</b>{s[2:]}</p>')
        else:
            if bul or rows:
                flush()
            para.append(s)
    flush()
    return "".join(html), "".join(notes)


def theory_pages(text):
    out = []
    for pg in re.split(r"^@page ", text, flags=re.M)[1:]:
        head, _, body = pg.partition("\n")
        pid, title, eyebrow, lede = [s.strip() for s in head.split("|", 3)]
        out.append(
            f'<article class="page" id="{pid}" data-title="{title}" data-group="Theory" hidden>\n'
            f'  <header class="hero"><p class="eyebrow"><b>Theory</b> &middot; {eyebrow}</p><h1>{title}</h1><p class="lede">{lede}</p></header>'
        )
        intro, *qs = re.split(r"^@q ", body, flags=re.M)
        if intro.strip():
            out.append(intro.strip())
        for blk in qs:
            qline, _, ans = blk.partition("\n")
            m = re.match(r"\[([^\]]*)\]\s*(.*)", qline)
            tags, q = (m.group(1), m.group(2)) if m else ("", qline)
            pills = "".join(
                f'<span class="pill {"o" if i else "g"}">{tg.strip()}</span>'
                for i, tg in enumerate(x for x in tags.split("|") if x.strip())
            )
            html, notes = _answer(ans)
            out.append(
                f'  <section class="card paperq tq"><div class="hd"><h3>{q}</h3><div class="tags">{pills}</div></div>'
                f'<details class="exam"><summary>Model answer</summary><div class="in"><div class="write"><span class="k">WRITE THIS</span>{html}</div>{notes}</div></details></section>'
            )
        out.append("</article>\n")
    return "\n".join(out)
