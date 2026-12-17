"""Check the static site as a crawler would see it. No network or third-party modules."""
import csv
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urldefrag, urljoin, urlsplit
from xml.etree import ElementTree

public = Path("public")
catalog = json.loads((public / "articles.json").read_text())
base = catalog["url"]
guide = (public / "llms.txt").read_text()
full = (public / "llms-full.txt").read_text()
published = {p["permalink"]: Path(p["path"]) for p in csv.DictReader(sys.stdin) if p["kind"] == "page"}
fences = re.compile(r"^```.*?^```", re.M | re.S)


class Page(HTMLParser):
    def __init__(self, url, text):
        super().__init__()
        self.url = url
        self.ids = set()
        self.links = set()
        self.headings = []
        self.contents = []
        self.in_contents = False
        self.in_schema = False
        self.feed(text)
        assert self.canonical == self.schema["url"] == url, url
        assert self.description == self.schema["description"], url

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, (self.url, a["id"])
            self.ids.add(a["id"])
            if tag in ("h2", "h3", "h4", "h5", "h6"):
                self.headings.append(self.url + "#" + a["id"])
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a["href"]
        if tag == "link" and a.get("type") == "text/markdown":
            self.markdown = a["href"]
        if tag == "meta" and a.get("name") == "description":
            self.description = a["content"]
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_schema = True
        if tag == "nav":
            self.in_contents = a.get("id") == "TableOfContents"
        if self.in_contents and tag == "a":
            self.contents.append(unquote(urljoin(self.url, a["href"])))
        for attr in ("href", "src", "poster"):
            if attr in a:
                self.links.add(urljoin(self.url, a[attr]))
        if "data-sections" in a:
            json.loads(a["data-sections"])

    def handle_endtag(self, tag):
        if tag == "nav":
            self.in_contents = False

    def handle_data(self, data):
        if self.in_schema:
            self.schema = json.loads(data)
            self.in_schema = False


def local_file(url):
    return public / unquote(urlsplit(url).path).lstrip("/")


def check_link(source, link):
    if not link.startswith(base):
        return
    url, fragment = urldefrag(link)
    assert url in pages or local_file(url).is_file(), (source, link)
    if fragment and url in pages:
        assert unquote(fragment) in pages[url].ids, (source, link)


pages = {}
for file in public.rglob("index.html"):
    url = urljoin(base, file.parent.relative_to(public).as_posix() + "/")
    pages[url] = Page(url, file.read_text())
sitemap = ElementTree.parse(public / "sitemap.xml")
assert {loc.text for loc in sitemap.findall(".//{*}loc")} == pages.keys()
assert f"Sitemap: {base}sitemap.xml" in (public / "robots.txt").read_text()
feed = ElementTree.parse(public / "rss.xml")
assert {link.text for link in feed.findall("channel/item/link")} == published.keys()
assert {a["url"] for a in catalog["articles"]} == published.keys()
assert len(catalog["articles"]) == len(published) > 0
assert guide.startswith("# " + catalog["site"] + "\n")
assert full.count("[Original page](") == len(published)

for url, page in pages.items():
    for link in page.links:
        check_link(url, link)
    if "image" in page.schema:
        check_link(url, page.schema["image"])
    if page.schema["@type"] in ("WebSite", "CollectionPage"):
        for item in page.schema["mainEntity"]["itemListElement"]:
            assert item["url"] in page.links, (url, item)

for article in catalog["articles"]:
    url = article["url"]
    page = pages[url]
    assert url in pages[base].links and url in pages[article["topicUrl"]].links, url
    assert article["topicUrl"] in page.links, url
    assert page.schema["@type"] == "BlogPosting" and page.schema["headline"] == article["title"], url
    assert page.schema["author"]["name"] == article["author"]["name"], url
    assert page.description == article["description"] and page.description.strip(), url
    assert page.schema["datePublished"] == article["datePublished"], url
    assert page.schema.get("dateModified", article["datePublished"]) == article["dateModified"], url
    assert [s["url"] for s in article["sections"]] == page.headings, url
    if len(page.headings) > 1:
        assert page.contents == page.headings, url
    assert page.markdown == article["markdown"] and guide.count(f"({page.markdown})") == 1, url
    markdown = local_file(page.markdown).read_text()
    assert markdown.startswith("# " + article["title"] + "\n") and f"({url})" in markdown, url
    assert article["description"] in markdown and "{{<" not in markdown, url
    assert markdown.strip() in full, url
    # Link normalization must leave code examples intact.
    assert fences.findall(published[url].read_text()) == fences.findall(markdown), url

for file in [public / "llms.txt", *public.rglob("index.md")]:
    for link in re.findall(r"\]\((https?://[^)\s]+)\)", file.read_text()):
        check_link(file, link)

print(f"Checked {len(pages)} HTML pages, {len(published)} articles and {sum(len(pages[p].headings) for p in published)} section links.")
