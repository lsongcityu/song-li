"""Check the generated homepage and its local assets without accessing the network."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1] / "public"


class Homepage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.anchors, self.files = set(), set(), set()
        self.slides, self.picks = 0, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            if a["id"] in self.ids:
                raise ValueError("Duplicate id: " + a["id"])
            self.ids.add(a["id"])
        classes = a.get("class", "").split()
        self.slides += "frame" in classes
        self.picks += "pick" in classes
        for field in ("src", "srcset", "href", "xlink:href"):
            url = a.get(field, "")
            if not url:
                continue
            if url.startswith("#"):
                self.anchors.add(url[1:])
            elif not urlsplit(url).scheme:
                self.files.add(urlsplit(url).path)


page = Homepage()
page.feed((root / "index.html").read_text())
if page.anchors - page.ids:
    raise SystemExit(f"Missing anchors: {page.anchors - page.ids}")
if page.slides != page.picks or page.slides < 1:
    raise SystemExit("Check cover images and project selectors")
for relative in sorted(page.files):
    path = root / relative
    if not path.is_file() or path.stat().st_size == 0:
        raise SystemExit(f"Missing asset: {relative}")
    if path.suffix == ".svg":
        ElementTree.parse(path)
print(f"OK: {page.slides} projects, {len(page.anchors)} internal links, {len(page.files)} assets.")
