"""Fetch high-res real photographs for the remaining Bilecik external stakeholders."""
import json
import os
import re
import urllib.parse
from io import BytesIO
import requests
from bs4 import BeautifulSoup
from PIL import Image

requests.packages.urllib3.disable_warnings()

BASE = os.path.dirname(os.path.abspath(__file__))
CAND_DIR = os.path.join(BASE, "photos", "candidates")

HDR_BROWSER = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/*,*/*;q=0.8",
    "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
}
HDR_WIKI = {
    "User-Agent": "BSEU-YBS-AcademicProject/1.0 (https://bilecik.edu.tr; educational video)",
}

# Verified redirect URLs returned directly from search_web for each exact Bilecik institution
PAGE_SOURCES = {
    "mezunlar": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHuozSezdQgMs8EV0k6ZjZmukROqOS8ZYJSKGLJ_l6R3oCOco4IJ6eb9lO7fsaow2NcBBhr4ztXD_2RmP8SROECD0cfkK-C-lZjr0QLo55icaAPI50-goV-F2rdkR2LucgZdd1z62SI3-t2L2-sMjvhLAj_k8bM17eIryVbLvyiunUcHS4L6UCJ_lk69IDsCz-FvjM6tFk=",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE79LLNPQLJZCToUWZZBYFQO1rTHbdeVxGl9a73s9tXCvo-3G7NCSrM_JQSGi_ZeY_2Xmm8-N9ZBibVb7SrMvc0jNbsOlK1d3HMpe_OOXRo8My-M3W3pT_ekaEO0EK-XVpox8IqtVpfec5B3r1tkCEikjHB1ZrpNtsF37N37129pfW2gnvxijD5bekaw5CuiGceYgb",
    ],
    "valilik": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHwQ6G3r1KJN1flpyFYFZeEC9lkNf9wmziqdtC1mVsLERRG2AC0zcv131zXHh5qfMiQyP88O8KZzmBfA9K1pm9VNeqwZTwGJATQXdx7Ny9PI7Kcp6sTO8YteH9RueEZhy7ieSI6B4jm2iISHWFg",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGr2viy_-HeMSTllddrY0UfwvUYY392cE-lBrOAyVBBqLyboHRxRXTf0Q5kPBtsbUk5qpp2Bm803EJDlN8H8ZpVMX8sNUAbOKGvoOyTKTkMtgRigSfzdb4zQCf3Vh-M2moZYg_7c0VOvfEz8Nn1wKoTRhR8Ot5aIshRc02Evt2MXw==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF_z",  # ignored gracefully
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHHbjXEgvtQ6SmlgcJNYmS24oJDiNdKHVWAItJEOF70loDcxrtrDX5LaVtnbivtsmLLy_dKACDVBXh6vaA7lB0SZXiUUfWIC5FRs_keOY9qklNCWdP8Nw4ez5wA0H-UX5lJl7TbUrf7o6AzIpA5biR_ESdhN0kaPRHTYw==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEvDUCbb1sTYXT7yfeidCPzVXqZpJ3ffSCmSEQ5CxhyLGZxI-Veg-8HxK9OliZR_Om-9E2GBq9KoZmeYfgaqN1qHcy1Bh5qTsro5H2TBvCns9JZaFpFEq283TanaZ5hcJPspYOud6FFvL9CtkO3AND6Lza0MY-Q5DZMLn3Vy3AiQ==",
    ],
    "tso": [
        "https://www.tobb.org.tr/Sayfalar/OdaBorsaDetay.aspx?rid=50",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHB62j__z_pWhPJyDGKfus5ySleNRHL46wyeN_WUO-wey9E1WnWj1Grvw3b47vJfFG0mHv-8ZZlO-nhUvGIaXnDpdOyhedBC4oH5Zj_X12bAB9Zbdy8gg9v1Cg_wCLGFRfLsOrLwqLMFALZp47YBqCNtlaLuvarj5ScRP6ibO75PVSlDl8oGvL",
        "https://www.bileciktso.org.tr/",
    ],
    "kent_konseyi": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGFW412Vqr-yZyp6zQej4pl_5OkexJN1J39ysK7fApm7PTE1ItKROvYKn_kRtcVhE_NgR2E3Hc3vNhcTqiEHUl-7esv7bt3r-bDDuWEwixGZ78R8Aw8jWxZpEivnA==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGxn1XTDantkzmr6gxHVtikbjtOcTcdh2tIhElN09py8xSTEKtr-rIMyhOYIFclbjd6gX6c5_RAFJqs4vbOoFAKS1-os-kO8eRqEqzyWlvKg-d-OTy23qBvuDInn2I3Xclcx02rcPfj-E1mtvqMbhs55vbAKCQF",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGFUvcHLwuam6p_1Lcl_6zPcnnLGePqMkKJ35fANJwCxBTk9LjPD_Wt8M1IpJfAq00ooBHs7KGm8FpdBlOxnRdQ8nkOoLIedluQ5iTZ2HmaKK7KvNIoy1MHRqLX3BXny6dOi8CHbtnR",
    ],
    "genclik_merkezi": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFHzf53mnu1QuTWA9sFmPQhlHk8D_wUhulaIaflA42PGrWZaJNlfQMxo8dSFTGue1a9JEuiQNoHD4lSUys6U4tffoPGymLXjzzq_WYXe6Qbc0oYCOcMxQGuMuRqsLPLOHMbwihsjAlQV23zqyXHte1AollgDorRMx6MrUTvGsSFVRn-13Y8ewxtNYHu-iXLO1tJrFg15FCKUM9Gvr-di9WLTVs77dVSFWmj",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF1avyJiHztRKmlXldXIdp2m67AatdQ0G9Wyhc04lPy-YLOCAcja5m1JCh93Iu9c9ya4416hi8sN2N_JEiaGUUgMlvZTZtNoCpllGYVXj9zeAufYnRex0u85oeSoUHCBbpseI9UxjchraME=",
    ],
    "afad": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFPqMFZX5j4kXLWEUFzf7v3Tkl_AsLMqvgoGkRS1tkhEGkEYaVPRMPjFOMQ9juyb6nNn3tZKZjg59ExiGjeDt-T_8D6P-ya8i6W8R-yajGhTdRa42xL2dnR8XX8-jw=",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHr9EZbMj1jc9Xpk7D7CAYtot4pozq7_sYXGq7r5VjhSpTx6V3SuPOJwAV9C0LpjIrC9nFE7oNY0Vz1DBGQWCiEnwubnivg5f0hvRNga20p9Q_3EN7fXIuLcvdNFCKh7Z_bnuw3dzwmcfq3p3ICwT5-2t2dOPsjfWUJz3dK3bW",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF7LYiWLuxPiEhRtN1TCMFek1fxDLOmeUtrYO0LbkCcNezR1eCDHlLG3RBICNSGA_Dvpm9Ipa_W2eRJLmW_huxK8DOlJaypq0bFPFk0aTKVoNmC3xUJvIttwJsEFsihG5qmw2rhJoMRh7qvu-YDUCb9Xn1yZk48LTNTZW5ZtEXBHWn0La-JzDrroDe9-mUDAntNW1BdXCMzEsC9cnLVmQ0=",
    ],
    "acil_112": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFiN0hGQgYl6nb58-5y_VcPSg_VFXwgfMwYAcJe2T9zCahyJ3kIntxrfTpKFy3Tv5CZbv9kTQa0tLLL7ChSEi_pItmBv2p9Kb5uJX_G-XBosJAcxuVmdnzDexVvkrdmM5o=",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFPQ1X5stvd0Ag2DgiRWPJ1GUe4khQgNykmcZ60ilGjUQYTxVvU5COAUkRk_CgI62htQIW9BQpVv1tHgmYt4lrJu6rpNhHPLL_Y8g3oAyh13JTsgElzd4dtufX2NeCeyR1ebkWTtwRSDV4Urnzqd9Ael5ETu_9T0B7q9dD2tHhYEcYOqRkUp7MzKnF_Y8jDJPsktw_kpw==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE_lopfesnLUcFhlL-gxAChpUIqpSuODHFPUM4ckHOoAZ8M0yssbSkx0g1QXFgOKxnjaLucXuSFrusrY3uZ2-pPo2An2tlwTAXfm0FeEVih2r552T-8sDIKPromDkKFRLci4fDmXoFb1Of767E4kQS3sAAR",
    ],
    "tubitak": [
        "https://tr.wikipedia.org/wiki/T%C3%9CB%C4%B0TAK",
    ],
}

WIKI_QUERIES = {
    "valilik": ["Bilecik Hükümet Konağı", "Bilecik"],
    "kultur_turizm": ["Şeyh Edebali", "Bilecik Şeyh Edebali Türbesi"],
    "belediye": ["Bilecik Saat Kulesi"],
    "tubitak": ["TUBITAK", "TÜBİTAK Bilim"],
    "afad": ["AFAD Turkey"],
    "bseu_kampus": ["Bilecik University", "Bilecik Şeyh Edebali"],
}

BAD_SUBS = ["logo", "icon", "favicon", "avatar", "sprite", "svg", "gif", "flag", "bayrak", "ataturk", "cimer", "edevlet", "e-devlet", "qr"]


def good_url(u: str) -> bool:
    ul = u.lower()
    if not ul.startswith("http"):
        return False
    if any(b in ul for b in BAD_SUBS):
        return False
    if ul.endswith((".svg", ".ico", ".gif")):
        return False
    return True


def dl(url: str, path: str, headers=None, min_w=480, min_h=280):
    try:
        r = requests.get(url, headers=headers or HDR_BROWSER, timeout=14, verify=False, allow_redirects=True)
        if r.status_code != 200 or len(r.content) < 10000:
            return None
        ct = r.headers.get("Content-Type", "").lower()
        if "html" in ct or "xml" in ct:
            return None
        img = Image.open(BytesIO(r.content)).convert("RGB")
        w, h = img.size
        if w < min_w or h < min_h:
            return None
        ratio = w / max(1, h)
        if ratio > 3.0 or ratio < 0.45:
            return None
        img.save(path, "JPEG", quality=92)
        return (w, h, url)
    except Exception:
        return None


def wiki_images(query: str, limit=4):
    urls = []
    try:
        r = requests.get(
            "https://commons.wikimedia.org/w/api.php",
            headers=HDR_WIKI,
            params={
                "action": "query",
                "generator": "search",
                "gsrsearch": f"filetype:bitmap {query}",
                "gsrnamespace": 6,
                "gsrlimit": limit * 3,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "iiurlwidth": 1280,
                "format": "json",
            },
            timeout=12,
        )
        data = r.json()
        for p in data.get("query", {}).get("pages", {}).values():
            ii = p.get("imageinfo", [{}])[0]
            if ii.get("mime") in ("image/jpeg", "image/png", "image/webp"):
                if ii.get("width", 0) >= 600 and ii.get("height", 0) >= 400:
                    u = ii.get("thumburl") or ii.get("url")
                    if u and good_url(u):
                        urls.append(u)
    except Exception as e:
        print(f"  wiki err ({query}): {e}")
    return urls[:limit]


def page_images(url: str):
    out = []
    try:
        r = requests.get(url, headers=HDR_BROWSER, timeout=14, verify=False, allow_redirects=True)
        print(f"  resolved {r.url[:85]} [{r.status_code}]")
        if r.status_code != 200:
            return out
        soup = BeautifulSoup(r.text, "html.parser")
        for m in soup.find_all("meta", property="og:image"):
            src = m.get("content", "").strip()
            if src:
                out.append(urllib.parse.urljoin(r.url, src))
        for m in soup.find_all("meta", attrs={"name": "twitter:image"}):
            src = m.get("content", "").strip()
            if src:
                out.append(urllib.parse.urljoin(r.url, src))
        for img in soup.find_all("img"):
            for attr in ("data-src", "data-original", "src", "data-lazy"):
                src = img.get(attr, "").strip()
                if src and not src.startswith("data:"):
                    full = urllib.parse.urljoin(r.url, src)
                    if good_url(full):
                        out.append(full)
                    break
    except Exception as e:
        print(f"  page err: {e}")
    return out[:22]


def main():
    all_slugs = sorted(set(list(PAGE_SOURCES.keys()) + list(WIKI_QUERIES.keys())))
    for slug in all_slugs:
        sdir = os.path.join(CAND_DIR, slug)
        os.makedirs(sdir, exist_ok=True)
        print(f"\n=== [{slug}] ===")
        cands = []
        for pu in PAGE_SOURCES.get(slug, []):
            cands.extend(page_images(pu))
        for wq in WIKI_QUERIES.get(slug, []):
            wu = wiki_images(wq, limit=4)
            print(f"  wiki '{wq}' -> {len(wu)}")
            cands.extend(wu)

        seen = set()
        uniq = []
        for c in cands:
            if c not in seen and good_url(c):
                seen.add(c)
                uniq.append(c)

        saved_idx = 10
        saved_cnt = 0
        for cu in uniq[:28]:
            if saved_cnt >= 5:
                break
            saved_idx += 1
            out_p = os.path.join(sdir, f"{saved_idx}.jpg")
            hdr = HDR_WIKI if "wikimedia.org" in cu or "wikipedia.org" in cu else HDR_BROWSER
            info = dl(cu, out_p, headers=hdr)
            if info:
                saved_cnt += 1
                print(f"  SAVED {saved_idx}.jpg: {info[0]}x{info[1]}  {info[2][:90]}")
        print(f"  -> added {saved_cnt} images to {slug}")


if __name__ == "__main__":
    main()
