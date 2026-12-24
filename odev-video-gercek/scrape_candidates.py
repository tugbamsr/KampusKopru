"""Fetch real, public, high-resolution candidate photos from official Bilecik institution sites + Wikimedia Commons."""
import json
import os
import re
import ssl
import urllib.parse
from io import BytesIO
import requests
from bs4 import BeautifulSoup
from PIL import Image

requests.packages.urllib3.disable_warnings()

BASE = os.path.dirname(os.path.abspath(__file__))
CAND_DIR = os.path.join(BASE, "photos", "candidates")
os.makedirs(CAND_DIR, exist_ok=True)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/*,*/*;q=0.8",
    "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
}

SESSION = requests.Session()
SESSION.headers.update(HEADERS)

BAD_KEYWORDS = [
    "logo", "icon", "favicon", "avatar", "sprite", "svg", "gif",
    "bayrak", "flag", "ataturk", "cb_", "bakan", "twitter", "facebook",
    "instagram", "youtube", "whatsapp", "qr", "banner-bg", "loading",
    "placeholder", "default", "button", "arrow", "badge", "footer",
    "header", "arma", "cumhur", "e-devlet", "edevlet", "cimer", "ekap",
]

TARGETS = [
    {
        "slug": "bseu_kampus",
        "name": "Bilecik Şeyh Edebali Üniversitesi (Gülümbe Kampüsü)",
        "urls": [
            "https://tanitim.bilecik.edu.tr/",
            "https://www.bilecik.edu.tr/",
            "https://www.bilecik.edu.tr/iibf",
        ],
        "wiki": ["Bilecik Şeyh Edebali Üniversitesi", "Bilecik University"],
    },
    {
        "slug": "mezunlar",
        "name": "Mezun Öğrenciler",
        "urls": [
            "https://www.bilecik.edu.tr/mezun",
            "https://mezun.bilecik.edu.tr/",
            "https://www.bilecik.edu.tr/yonetimbilisimsistemleri",
        ],
        "wiki": ["Bilecik mezuniyet"],
    },
    {
        "slug": "valilik",
        "name": "Bilecik Valiliği",
        "urls": [
            "https://www.bilecik.gov.tr/",
            "https://www.bilecik.gov.tr/hukumet-konagi",
            "https://www.bilecik.gov.tr/tarihi-valilik-binasi",
        ],
        "wiki": ["Bilecik Hükümet Konağı", "Bilecik Valiliği"],
    },
    {
        "slug": "belediye",
        "name": "Bilecik Belediyesi",
        "direct": [
            "https://www.bilecik.bel.tr/Public/Upload/Binalarimiz/ana_bina.jpg",
            "https://kalkinmagalerisi.org.tr/files/upload/images/processed/o_1gf11j7mu1e871pml1ace24l1967.jpg",
        ],
        "urls": [
            "https://www.bilecik.bel.tr/",
        ],
        "wiki": ["Bilecik Belediyesi"],
    },
    {
        "slug": "tso",
        "name": "Bilecik Ticaret ve Sanayi Odası (TSO)",
        "urls": [
            "https://www.bileciktso.org.tr/",
            "http://www.bileciktso.org.tr/",
            "https://www.bileciktso.org.tr/galeri",
            "https://www.bileciktso.org.tr/iletisim",
        ],
        "wiki": ["Bilecik Ticaret ve Sanayi Odası"],
    },
    {
        "slug": "kultur_turizm",
        "name": "Bilecik İl Kültür ve Turizm Müdürlüğü",
        "urls": [
            "https://bilecik.ktb.gov.tr/",
            "https://bilecik.ktb.gov.tr/TR-68553/iletisim.html",
        ],
        "wiki": ["Bilecik", "Şeyh Edebali Türbesi"],
    },
    {
        "slug": "kent_konseyi",
        "name": "Bilecik Kent Konseyi",
        "urls": [
            "https://www.bilecikkentkonseyi.org/",
            "https://bilecikkentkonseyi.org/",
            "http://www.bilecikkentkonseyi.org/",
        ],
        "wiki": [],
    },
    {
        "slug": "bebka",
        "name": "BEBKA (Bursa Eskişehir Bilecik Kalkınma Ajansı)",
        "urls": [
            "https://www.bebka.org.tr/",
            "https://www.bebka.org.tr/hakkimizda",
            "https://www.bebka.org.tr/iletisim",
            "https://bebka.org.tr/bilecik-yatirim-destek-ofisi",
        ],
        "wiki": ["BEBKA"],
    },
    {
        "slug": "bilsem",
        "name": "Bilecik BİLSEM (Bilim ve Sanat Merkezi)",
        "urls": [
            "https://bilecikbilsem.meb.k12.tr/",
            "https://bozuyukbilsem.meb.k12.tr/",
        ],
        "wiki": [],
    },
    {
        "slug": "meb_arge",
        "name": "Bilecik İl Millî Eğitim Müdürlüğü & AR-GE / Ortaöğretim",
        "urls": [
            "https://bilecik.meb.gov.tr/",
            "https://bilecikarge.meb.gov.tr/",
        ],
        "wiki": ["Bilecik"],
    },
    {
        "slug": "genclik_merkezi",
        "name": "Bilecik Gençlik Merkezi",
        "urls": [
            "https://bilecik.gsb.gov.tr/",
            "https://bilecik.gsb.gov.tr/Sayfalar/2366/2365/Genclik-Merkezleri.aspx",
        ],
        "wiki": [],
    },
    {
        "slug": "afad",
        "name": "Bilecik AFAD",
        "urls": [
            "https://bilecik.afad.gov.tr/",
            "https://bilecik.afad.gov.tr/fotograf-galerisi",
        ],
        "wiki": ["AFAD"],
    },
    {
        "slug": "acil_112",
        "name": "Bilecik 112 Acil Çağrı Merkezi",
        "urls": [
            "https://bilecik.112.gov.tr/",
            "https://bilecik.112.gov.tr/fotograf-galerisi",
            "https://www.bilecik.gov.tr/112-acil-cagri-merkezi-mudurlugu",
        ],
        "wiki": [],
    },
    {
        "slug": "tubitak",
        "name": "TÜBİTAK",
        "urls": [
            "https://tubitak.gov.tr/tr",
            "https://tubitak.gov.tr/tr/kurumsal/hakkimizda",
        ],
        "wiki": ["TÜBİTAK", "TUBITAK building"],
    },
]


def is_good_url(u: str) -> bool:
    ul = u.lower()
    if any(b in ul for b in BAD_KEYWORDS):
        return False
    if ul.endswith(".svg") or ul.endswith(".ico") or ul.endswith(".gif"):
        return False
    return ul.startswith("http")


def download_image(url: str, out_path: str, min_w=500, min_h=300):
    try:
        r = SESSION.get(url, timeout=14, verify=False)
        if r.status_code != 200 or len(r.content) < 12000:
            return None
        ct = r.headers.get("Content-Type", "").lower()
        if "html" in ct or "xml" in ct:
            return None
        img = Image.open(BytesIO(r.content)).convert("RGB")
        w, h = img.size
        if w < min_w or h < min_h:
            return None
        # Skip extreme thin banners
        ratio = w / max(1, h)
        if ratio > 3.2 or ratio < 0.42:
            return None
        img.save(out_path, "JPEG", quality=92)
        return {"w": w, "h": h, "bytes": len(r.content), "url": url}
    except Exception:
        return None


def wiki_search_images(query: str, max_items=4):
    urls = []
    try:
        r = SESSION.get(
            "https://commons.wikimedia.org/w/api.php",
            params={
                "action": "query",
                "generator": "search",
                "gsrsearch": f"filetype:bitmap {query}",
                "gsrnamespace": 6,
                "gsrlimit": max_items * 2,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "iiurlwidth": 1280,
                "format": "json",
            },
            timeout=12,
        )
        data = r.json()
        pages = data.get("query", {}).get("pages", {})
        for p in pages.values():
            ii = p.get("imageinfo", [{}])[0]
            mime = ii.get("mime", "")
            if mime not in ("image/jpeg", "image/png", "image/webp"):
                continue
            w = ii.get("width", 0)
            h = ii.get("height", 0)
            if w >= 640 and h >= 400:
                u = ii.get("thumburl") or ii.get("url")
                if u and is_good_url(u):
                    urls.append(u)
    except Exception:
        pass
    return urls[:max_items]


def extract_page_images(page_url: str, max_urls=16):
    found = []
    try:
        r = SESSION.get(page_url, timeout=14, verify=False)
        if r.status_code != 200:
            return found
        soup = BeautifulSoup(r.text, "html.parser")
        # OpenGraph image first
        for m in soup.find_all("meta", property="og:image"):
            src = m.get("content", "").strip()
            if src:
                found.append(urllib.parse.urljoin(page_url, src))
        for img in soup.find_all("img"):
            for attr in ("data-src", "data-original", "src", "data-lazy"):
                src = img.get(attr, "").strip()
                if src and not src.startswith("data:"):
                    full = urllib.parse.urljoin(page_url, src)
                    if is_good_url(full):
                        found.append(full)
                    break
        # Background image URLs in inline style
        for match in re.findall(r'url\(["\']?([^"\')]+?\.(?:jpg|jpeg|png|webp))["\']?\)', r.text, re.I):
            full = urllib.parse.urljoin(page_url, match)
            if is_good_url(full):
                found.append(full)
    except Exception:
        pass
    # Deduplicate keeping order
    seen = set()
    uniq = []
    for u in found:
        if u not in seen:
            seen.add(u)
            uniq.append(u)
    return uniq[:max_urls]


def main():
    manifest = {}
    for tgt in TARGETS:
        slug = tgt["slug"]
        sdir = os.path.join(CAND_DIR, slug)
        os.makedirs(sdir, exist_ok=True)
        print(f"\n=== [{slug}] {tgt['name']} ===")
        cand_urls = list(tgt.get("direct", []))
        for u in tgt.get("urls", []):
            got = extract_page_images(u, max_urls=18)
            print(f"  page {u} -> {len(got)} candidate urls")
            cand_urls.extend(got)
        for wq in tgt.get("wiki", []):
            wg = wiki_search_images(wq, max_items=4)
            print(f"  wiki '{wq}' -> {len(wg)} urls")
            cand_urls.extend(wg)

        # Dedupe
        seen = set()
        uniq = []
        for u in cand_urls:
            if u not in seen and is_good_url(u):
                seen.add(u)
                uniq.append(u)

        saved = []
        for idx, cu in enumerate(uniq[:35]):
            if len(saved) >= 5:
                break
            out_p = os.path.join(sdir, f"{len(saved)+1}.jpg")
            info = download_image(cu, out_p)
            if info:
                info["file"] = out_p
                saved.append(info)
                print(f"  SAVED #{len(saved)}: {info['w']}x{info['h']}  {cu[:90]}")

        manifest[slug] = {"name": tgt["name"], "saved": saved}
        print(f"  TOTAL saved for {slug}: {len(saved)}")

    mf_path = os.path.join(CAND_DIR, "manifest.json")
    with open(mf_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\nDone! Manifest: {mf_path}")


if __name__ == "__main__":
    main()
