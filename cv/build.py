"""Builds the CVs (English and Croatian PDF) from cv.json, in the style of the site.

    python cv/build.py            build both PDFs
    python cv/build.py --check    only say whether they are up to date with cv.json

A text in cv.json is either one string for both languages or {"en": ..., "hr": ...}.
A duration is "2026-10" or "2026"; leave out "to" while something is still going on.
The text size adjusts itself so that everything stays on one page.
The PDFs are public: never add a phone number or a home address."""
import base64, hashlib, html, json, math, pathlib, re, subprocess, sys, tempfile

here = pathlib.Path(__file__).resolve().parent
root = here.parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
S = "https://doramitic.com/"
FILES = {"en": "Dora-Mitic-CV-EN.pdf", "hr": "Dora-Mitic-Zivotopis-HR.pdf"}
SMALLEST = 0.9  # below this the text is too small to read comfortably
WORDS = {
    "en": dict(title="Dora Mitić, CV", experience="Experience", projects="Projects", education="Education", skills="Skills", languages="Languages", awards="Awards and certificates", interests="Interests"),
    "hr": dict(title="Dora Mitić, životopis", experience="Iskustvo", projects="Projekti", education="Obrazovanje", skills="Vještine", languages="Jezici", awards="Nagrade i certifikati", interests="Interesi"),
}
MONTHS = {
    "en": "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
    "hr": "sij velj ožu tra svi lip srp kol ruj lis stu pro".split(),
    "od": "siječnja veljače ožujka travnja svibnja lipnja srpnja kolovoza rujna listopada studenog prosinca".split(),
}


def when(l, d):
    """{"from": "2026-10", "to": "2027-01"} -> "Oct 2026 to Jan 2027", in Croatian "lis 2026. – sij 2027."."""
    def date(s, names):
        y, _, m = s.partition("-")
        return (names[int(m) - 1] + " " if m else "") + y + ("." if l == "hr" else "")
    a, b = d["from"], d.get("to")
    if not b:
        return "since " + date(a, MONTHS["en"]) if l == "en" else "od " + date(a, MONTHS["od"])
    if a == b:
        return date(a, MONTHS[l])
    return date(a, MONTHS[l]) + (" to " if l == "en" else " – ") + date(b, MONTHS[l])


def stamp():
    """Changes whenever something the PDFs are made of changes."""
    h = hashlib.sha256()
    for f in ("cv/cv.json", "cv/build.py", "img/dora.webp"):
        h.update((root / f).read_bytes().replace(b"\r\n", b"\n"))
    return h.hexdigest()


def rose(n, d, cx, cy, r):
    p = []
    for k in range(361):
        a = k / 360 * 2 * math.pi * d; q = r * math.cos(n / d * a)
        p.append(f"{cx + q * math.cos(a - math.pi / 2):.1f} {cy + q * math.sin(a - math.pi / 2):.1f}")
    return "M" + "L".join(p)


CSS = """@page{size:A4;margin:0}html{height:296mm;overflow:hidden}*{box-sizing:border-box;margin:0;padding:0}
body{position:relative;width:210mm;height:296mm;overflow:hidden;font:400 9.4pt/13.3pt "Instrument Sans",sans-serif;color:#1e1719;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-variant-numeric:tabular-nums}
h1,h2,h3{font-family:"STIX Two Text",serif;font-weight:500}a{color:inherit;text-decoration:none}
header{position:relative;height:58mm;background:#f8f0f2;overflow:hidden}
.art{position:absolute;inset:0;width:100%;height:100%}
.who{position:absolute;left:16mm;top:11mm;width:128mm}h1{font-size:44pt;line-height:46pt;letter-spacing:-.035em;color:#6b1a2f}
.degree{font:500 10.5pt/15pt "STIX Two Text",serif;color:#574a4d;margin-top:1mm}.lead{margin-top:2mm;color:#574a4d;font-size:10pt;line-height:14.4pt}
.photo{position:absolute;right:16mm;bottom:5.9mm;width:39mm;height:46.2mm;border-radius:0 0 19.5mm 19.5mm;overflow:hidden}.photo::before{content:"";position:absolute;left:0;right:0;bottom:0;height:39mm;border-radius:50%;background:#a8324a}.photo img{position:absolute;bottom:0;width:39mm;display:block}
.bar{display:flex;justify-content:space-between;background:#6b1a2f;color:#fff;padding:2.6mm 16mm;font-size:9pt;line-height:12pt}
main{position:relative;display:grid;grid-template-columns:1fr 54mm;gap:0 11mm;zoom:var(--k);width:calc(210mm/var(--k));padding:calc(7mm/var(--k)) calc(16mm/var(--k)) 0}
h2{font-size:16pt;line-height:19pt;letter-spacing:-.01em;color:#6b1a2f;margin-bottom:2mm}section+section{margin-top:5mm}
.row{display:flex;justify-content:space-between;gap:4mm;align-items:baseline}h3{font-size:11.6pt;line-height:15pt}.when,.meta{color:#6f6165;font-size:8.5pt;line-height:12pt}.when{white-space:nowrap}
.entry+.entry{margin-top:3.4mm}.entry p{color:#574a4d}.entry .meta{margin-top:.4mm}.entry ul{list-style:none;color:#574a4d;margin:.6mm 0}.entry li{position:relative;padding-left:3.4mm}.entry li::before{content:"";position:absolute;left:.4mm;top:2mm;width:1.1mm;height:1.1mm;border-radius:50%;background:#a8324a}
aside{font-size:9pt;line-height:12.5pt;border-left:.25mm solid #6b1a2f33;padding-left:7mm}aside b{font-weight:500;display:block}aside p{color:#574a4d}aside p+p{margin-top:.4mm}aside div p.meta{margin-top:0;color:#6f6165}aside div+div{margin-top:1.6mm}aside h2{font-size:13pt;line-height:16pt;margin-bottom:1.2mm}"""

def page(l, cv, k, fit=False):
    W, about = WORDS[l], cv["about"]
    img = base64.b64encode((root / "img/dora.webp").read_bytes()).decode()
    pick = lambda v: v[l] if isinstance(v, dict) else v
    # escaped text; words such as FER-a must not break at the hyphen
    x = lambda v: re.sub(r"\b([A-Z]{2,}-[a-z]+)", r'<span style="white-space:nowrap">\1</span>', html.escape(pick(v), quote=False)).replace(" %", "&nbsp;%")
    some = lambda v: x(", ".join(pick(s) for s in v))
    grid = "".join(f'<path d="M{x} 0V680"/>' for x in range(20, 2100, 64)) + "".join(f'<path d="M0 {y}H2100"/>' for y in range(20, 680, 64))
    # faded roses scattered around, some running off the edge: (petals n, d, x, y, radius, tilt)
    flower = lambda n, d, x, y, r, a: f'<path d="{rose(n, d, x, y, r)}" transform="rotate({a} {x} {y})"/>'
    roses = "".join(flower(*q) for q in [(7, 3, 1270, 40, 215, 11), (5, 3, 1500, 262, 78, 24), (4, 3, 2085, 520, 150, 17)])
    corner = flower(7, 3, 1960, 2930, 260, 8) + flower(5, 3, 1190, 2870, 85, 30)

    def entry(e):
        title = f'<a href="{S}{e["page"]}/">{x(e["title"])}</a>' if "page" in e else x(e["title"])
        points = "<ul>" + "".join(f"<li>{x(p)}</li>" for p in e["points"]) + "</ul>" if e.get("points") else ""
        return f'<div class="entry"><div class="row"><h3>{title}</h3><span class="when">{when(l, e["duration"])}</span></div><p>{x(e["summary"])}</p>{points}<p class="meta">{some(e["skills"])}</p></div>'

    def section(name, body):
        return f"<section><h2>{W[name]}</h2>{body}</section>" if body else ""

    left = "".join(section(n, "".join(map(entry, cv[n]))) for n in ("experience", "projects"))
    right = (section("education", "".join(f'<div><b>{x(e["title"])}</b><p>{x(e["place"])}</p><p class="meta">{when(l, e["duration"])}</p></div>' for e in cv["education"]))
             + section("skills", "".join(f'<div><b>{x(g["title"])}</b><p>{some(g["skills"])}</p></div>' for g in cv["skills"]))
             + section("languages", "".join(f'<p>{x(g["title"])}: {x(g["level"])}</p>' for g in cv["languages"]))
             + section("awards", "".join(f"<div><p>{x(a)}</p></div>" for a in cv["awards"]))
             + section("interests", f'<p>{x(cv["interests"])}</p>'))
    # finds the largest text size at which the page still ends 9 mm above the edge
    script = """<script>document.fonts.ready.then(()=>{const r=document.documentElement,m=document.querySelector('main'),end=287*96/25.4;let k=1.1;
for(;k>.6;k-=.01){r.style.setProperty('--k',k);if(m.getBoundingClientRect().bottom<=end)break}r.dataset.fit=k.toFixed(2)})</script>""" if fit else ""
    return f"""<!DOCTYPE html><html lang="{l}"><head><meta charset="utf-8"><title>{W['title']}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500&family=STIX+Two+Text:wght@400;500&display=block"><style>:root{{--k:{k}}}{CSS}</style></head><body><svg class="art" viewBox="0 0 2100 2960" fill="none" stroke="#6b1a2f" stroke-opacity=".09" stroke-width="3">{corner}</svg>
<header><svg class="art" viewBox="0 0 2100 580" fill="none"><g stroke="#6b1a2f" stroke-opacity=".1" stroke-width="2">{grid}</g><g stroke="#6b1a2f" stroke-opacity=".13" stroke-width="3">{roses}</g></svg>
<div class="who"><h1>Dora Mitić</h1><p class="degree">univ. bacc. ing. comp. · {x(about['place'])}</p><p class="lead">{x(about['summary'])}</p></div><div class="photo"><img src="data:image/webp;base64,{img}" alt=""></div></header>
<div class="bar"><a href="mailto:dora.pmitic@gmail.com">dora.pmitic@gmail.com</a><a href="{S}">doramitic.com</a><a href="https://www.linkedin.com/in/dora-mitic">linkedin.com/in/dora-mitic</a><a href="https://github.com/dora-mitic">github.com/dora-mitic</a></div>
<main><div>{left}</div><aside>{right}</aside></main>{script}</body></html>"""


def chrome(folder, text, *args):
    f = pathlib.Path(folder) / "cv.html"
    f.write_text(text, encoding="utf8")
    return subprocess.run([CHROME, "--headless=new", f"--user-data-dir={folder}/chrome", "--window-size=1000,1300", "--virtual-time-budget=8000", *args, f.as_uri()], check=True, capture_output=True, timeout=90).stdout.decode("utf8", "replace")


def main():
    if "--check" in sys.argv:
        made = here / "built.txt"
        if not made.exists() or made.read_text().strip() != stamp():
            sys.exit("the CVs are older than cv/cv.json: run python cv/build.py")
        return
    cv = json.loads((here / "cv.json").read_text(encoding="utf8"))
    for l, name in FILES.items():
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
            fit = re.search(r'data-fit="([\d.]+)"', chrome(d, page(l, cv, 1, fit=True), "--dump-dom"))
            if not fit:
                sys.exit(f"{name}: could not measure the page")
            k = float(fit[1])
            if k < SMALLEST:
                sys.exit(f"{name}: too much text for one page (it would need size {k:.0%}), shorten something in cv.json")
            chrome(d, page(l, cv, k), "--no-pdf-header-footer", f"--print-to-pdf={here / name}")
        print(f"{name}: text size {k:.0%}")
    (here / "built.txt").write_text(stamp() + "\n")


main()
