#!/usr/bin/env python3
"""Generate static per-route copies of index.html so GitHub Pages serves
every sitemap URL with HTTP 200 instead of 404.

Why: the site is a single-page app; only / and /sitemap.xml exist as real
files, so every virtual route (/beranda, /jelajahi, /novel/<id>, ...) returns
404 and Google cannot index it. Each generated <route>/index.html is a copy
of the root index.html with its canonical + og:url pointed at its own URL.

SEO per novel: title / description / og:title / og:description / og:image
diisi dari data novel lewat API. Bila API tidak bisa dijangkau saat
generate, dipakai data terakhir dari novel-meta-cache.json (dibuat
otomatis saat generate berhasil); bila cache pun tidak ada, halaman
novel memakai meta generik dan dicatat di laporan.

Halaman penulis (/penulis/<username>) dibuat untuk tiap penulis yang
punya novel terbit, dan ditambahkan ke sitemap.xml. Rute /baca/...
TIDAK PERNAH dibuatkan salinan statis. Halaman login-only (tulis,
perpustakaan, akun) TIDAK masuk sitemap.

Usage: python3 generate-static-routes.py   (run from the repo root)
Re-run after every index.html change. Do NOT push this script itself.
"""
import html
import json
import os
import re
import subprocess
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date

ROOT = os.path.dirname(os.path.abspath(__file__))
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
BASE_URL = "https://novel.sbmedia.my.id"
API = ("https://omjfsrkzhmmfwxhrpvww.supabase.co"
       "/functions/v1/api/api/novels?limit=100")
CACHE_FILE = os.path.join(ROOT, "novel-meta-cache.json")

CANON_RE = re.compile(
    r'<link rel="canonical" href="https://novel\.sbmedia\.my\.id/beranda">'
)
OGURL_RE = re.compile(
    r'(<meta property="og:url" content=")https://novel\.sbmedia\.my\.id/?(">)'
)
TITLE_RE = re.compile(r"<title>.*?</title>")
DESC_RE = re.compile(
    r'(<meta name="description" content=").*?(">)'
)
OGTITLE_RE = re.compile(
    r'(<meta property="og:title" content=").*?(">)'
)
OGDESC_RE = re.compile(
    r'(<meta property="og:description" content=").*?(">)'
)
OGIMG_RE = re.compile(
    r'(<meta property="og:image" content=").*?(">)'
)
TWTITLE_RE = re.compile(
    r'(<meta name="twitter:title" content=").*?(">)'
)
TWDESC_RE = re.compile(
    r'(<meta name="twitter:description" content=").*?(">)'
)


def fetch_page(offset, limit):
    """Satu halaman novel. Pakai curl (urllib sering IncompleteRead
    pada respons besar dari Edge Function)."""
    url = API.replace("limit=100", "limit=%d" % limit) + "&offset=%d" % offset
    last_err = None
    for _ in range(3):
        try:
            out = subprocess.run(
                ["curl", "-sS", "--max-time", "60", url],
                capture_output=True, timeout=70, check=True,
            )
            return json.loads(out.stdout.decode("utf-8"))
        except Exception as e:
            last_err = e
    # Fallback terakhir: urllib.
    try:
        req = urllib.request.Request(
            url, headers={"Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except Exception as e:
        raise last_err or e


def fetch_novels():
    """Ambil semua novel terbit dari API (paginasi). Kembalikan
    dict id -> novel, atau None bila API tidak bisa dijangkau."""
    out = {}
    offset = 0
    try:
        for _ in range(40):  # pengaman: maks 2000 novel
            data = fetch_page(offset, 50)
            items = data.get("novels", []) if isinstance(data, dict) else data
            if not items:
                break
            for n in items:
                if n.get("id"):
                    out[n["id"]] = n
            if isinstance(data, dict) and not data.get("has_more"):
                break
            offset += len(items)
        return out
    except Exception as e:
        print("API tidak bisa dijangkau (%s); memakai cache." % e)
        return None


def load_cache():
    try:
        with open(CACHE_FILE, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def save_cache(novels):
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(novels, f, ensure_ascii=False)
    except Exception as e:
        print("gagal menyimpan cache: %s" % e)


def esc(s):
    return html.escape(str(s or ""), quote=True)


def meta_for_novel(n):
    title = (n.get("title") or "Novel").strip()
    syn = re.sub(r"\s+", " ", str(n.get("synopsis") or "")).strip()
    desc = (syn[:157] + "...") if len(syn) > 160 else syn
    if not desc:
        desc = "Baca %s oleh %s di Nara Novel — gratis tanpa koin." % (
            title, n.get("author") or "SB_Media")
    cover = str(n.get("cover_url") or "")
    if not re.match(r"^https?://[^\s\"'<>]+$", cover):
        cover = None
    return {
        "title": "%s — Nara Novel" % title,
        "desc": desc,
        "og_title": "%s | Nara Novel" % title,
        "og_desc": desc,
        "og_image": cover,
    }


def meta_for_author(username, display_name):
    name = display_name or username
    return {
        "title": "%s — Penulis di Nara Novel" % name,
        "desc": "Profil penulis %s di Nara Novel: daftar novel, jumlah "
                "pengikut, dan total dibaca. Gratis tanpa koin." % name,
        "og_title": "%s | Nara Novel" % name,
        "og_desc": "Profil penulis %s di Nara Novel." % name,
        "og_image": None,
    }


def apply_meta(page_html, meta):
    page_html = TITLE_RE.sub(
        "<title>%s</title>" % esc(meta["title"]), page_html, count=1)
    page_html = DESC_RE.sub(
        r"\g<1>%s\g<2>" % esc(meta["desc"]), page_html, count=1)
    page_html = OGTITLE_RE.sub(
        r"\g<1>%s\g<2>" % esc(meta["og_title"]), page_html, count=1)
    page_html = OGDESC_RE.sub(
        r"\g<1>%s\g<2>" % esc(meta["og_desc"]), page_html, count=1)
    page_html = TWTITLE_RE.sub(
        r"\g<1>%s\g<2>" % esc(meta["og_title"]), page_html, count=1)
    page_html = TWDESC_RE.sub(
        r"\g<1>%s\g<2>" % esc(meta["og_desc"]), page_html, count=1)
    if meta.get("og_image"):
        page_html = OGIMG_RE.sub(
            r"\g<1>%s\g<2>" % esc(meta["og_image"]), page_html, count=1)
    return page_html


def main():
    novels = fetch_novels()
    from_cache = False
    if novels is None:
        novels = load_cache()
        from_cache = True
        if novels:
            print("memakai cache: %d novel" % len(novels))
        else:
            print("PERINGATAN: API gagal dan cache tidak ada — "
                  "halaman novel memakai meta generik.")
    else:
        save_cache(novels)
        print("novel dari API: %d" % len(novels))

    # Penulis: username unik dari novel terbit.
    authors = {}
    for n in novels.values():
        u = n.get("author_username")
        if u:
            authors[u] = n.get("author") or u

    # Tambahkan /penulis/<username> + /syarat.html ke sitemap bila belum ada.
    sm_path = os.path.join(ROOT, "sitemap.xml")
    tree = ET.parse(sm_path)
    root = tree.getroot()
    existing = {el.text.strip() for el in
                root.findall("sm:url/sm:loc", NS)}
    today = date.today().isoformat()
    added = []
    want = ["/syarat.html"] + [
        "/penulis/%s" % u for u in sorted(authors)
    ]
    for path in want:
        url = BASE_URL + path
        if url not in existing:
            u_el = ET.SubElement(root, "{http://www.sitemaps.org/schemas/sitemap/0.9}url")
            for tag, val in (("loc", url), ("lastmod", today),
                             ("changefreq", "weekly"), ("priority", "0.6")):
                c = ET.SubElement(
                    u_el, "{http://www.sitemaps.org/schemas/sitemap/0.9}%s" % tag)
                c.text = val
            added.append(url)
    if added:
        ET.indent(tree, space="  ")
        tree.write(sm_path, encoding="utf-8", xml_declaration=True)
        print("sitemap: +%d URL (%s)" % (len(added), ", ".join(added[:3])))

    tree = ET.parse(sm_path)
    urls = [el.text.strip() for el in tree.getroot().findall("sm:url/sm:loc", NS)]
    base = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()

    made, skipped, no_meta = [], [], []
    for url in urls:
        path = url.replace(BASE_URL, "", 1)
        if path in ("", "/"):
            skipped.append(url)
            continue
        if path.startswith("/baca/"):
            skipped.append(url)
            continue
        if path.endswith(".html"):
            # Halaman statis yang sudah berupa file (mis. /syarat.html).
            skipped.append(url)
            continue
        rel = path.lstrip("/") + "/index.html"
        page_html, n1 = CANON_RE.subn(
            '<link rel="canonical" href="%s">' % url, base, count=1)
        page_html, n2 = OGURL_RE.subn(r"\g<1>%s\g<2>" % url, page_html, count=1)
        assert n1 == 1, "canonical not found for %s" % url
        assert n2 == 1, "og:url not found for %s" % url
        m = re.match(r"^/novel/([0-9a-f-]+)$", path)
        am = re.match(r"^/penulis/([A-Za-z0-9_.-]+)$", path)
        if m and m.group(1) in novels:
            page_html = apply_meta(page_html, meta_for_novel(novels[m.group(1)]))
        elif am and am.group(1) in authors:
            page_html = apply_meta(
                page_html,
                meta_for_author(am.group(1), authors[am.group(1)]))
        elif m or am:
            no_meta.append(url)
        dest = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "w", encoding="utf-8") as f:
            f.write(page_html)
        made.append(rel)

    print("routes in sitemap: %d" % len(urls))
    print("generated: %d files, skipped: %d" % (len(made), len(skipped)))
    print("tanpa meta khusus (pakai generik): %d %s" % (
        len(no_meta), no_meta[:3]))
    if from_cache:
        print("CATATAN: generate memakai novel-meta-cache.json, "
              "bukan API live.")
    total = sum(os.path.getsize(os.path.join(ROOT, p)) for p in made)
    print("total size: %.1f MB" % (total / 1024 / 1024))
    print("sample:", made[:3])


if __name__ == "__main__":
    main()
