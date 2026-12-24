"""Fetch final real photos for TSO, BEBKA, TUBITAK, Kultur&Turizm, Ortaogretim."""
import os
import urllib.parse
from io import BytesIO
import requests
from bs4 import BeautifulSoup
from PIL import Image

requests.packages.urllib3.disable_warnings()
BASE = os.path.dirname(os.path.abspath(__file__))
CAND_DIR = os.path.join(BASE, "photos", "candidates")

HDR = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/*,*/*;q=0.8",
    "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
}

SOURCES = {
    "tso": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGXaqUEMbFkT4nmFtkLWINgGAKjXxCkQszgHx4tqF8TslYRIeoc_2sngfivlEiBOPpkMuJVs_B1Z9dpdykW4qKlIQNo6MHCT76Rr3VGN9QzKxtO6X6we0fR2O-acNZ1XsEMhfIagAETS1ZtbSVWOoLYHjK-D1MAnt1uyRg34tybTi0cVZxEWegMJ30QMc4JrVfvf084GdVKtUdpLViAMUdsyNNcoUSmAp6rRu13bee80_5BXbmPgz8wBeHBCDkN0ifzTAB7J_0YO7OEN3J9aThZCiNHbkmZJeraeeaBcjc=",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQG7LWijWYV94v4Dktvn5okZK91Zf-RIbxnhsChazLxIFxX9EoxGm11DBsA52qN2C8v-bkeG26VHe6ajwnZopRapxAwHrWDe-Mq3yIH1mUY7LO3DWyDWrjBNyo_fE9vLiT2_inLO6_usno5DV_L9NpASxSQvFr1ujub7VuhpxU5hUfwARCdBIDV7UtR1c5RJktUWMoV0M-Pgv0rL6Vu-AqC5fOhbCx0JNcrjSqw05wRA34v-1R3wsIRwrLb97TP1Rc0EPrEPCw==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH4i99epIx4rDiUcC6VXWkrvCJ19c0AFNcxt5JVe3mTnNgmbV6AKHtu-scrfWRq4kP6WscqPHqEnh978Z9jud_NEwWmGWAofDSzA_uLJCVBBIemMNuISsDsFHW3nweiFtdRzM1fgt3wrkYTwmXh9EiWiY6i3HaCYA==",
    ],
    "bebka": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHV-yuZ4SdH5k5G5X8ppA-OdoIUQsTaSWRbKlIQupICPJvPs-dczFs7M3z13wptHZyypieFVGYA_bOxYzEp7CBtG9rSnCK3FEGM5YHe8Mp-NoaiA_fp6CDUfdDJS8GPGrx095DXB5XLwMkj04EbPdVWHMEQjieeJ-zJ3vX5BFggjlZcOM6OlrtyKq-LubEOpC00puLDBWskM4eBTK1T4G9aFEt1Cdws2LTNr3EzLMyK-vxuaF4IyfltgciIKJmle5Jx-gGov5uA42TjzecKohn0OHJZWiZfl0TdKkODM0U0YIxMftM1o8yU-I2AwYhKUnlw7m2Z9WoK",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGGYmFHC0n4zIIdaRFfEhfbPCWD8qK5LIBTRsXKmLXp9bltl3rSRaYWiLqEsGB0OkFMSxoBKfS9OWsQ-GRtAhOOrVs1f8KURepcJ07_xE_qTZeJJz9B3ZGCPH2DnVklEytVhk_HqNMBMumraJR04WPlpS7OicjFjLNq9Qxwlx0RxqqkMOmrQ4mBUt9JLCT-Dg==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFKooG68rcrYYybMZwpWC9hX9KHvDVk448QMLvD7ryzBOGkgHKR-FElWhTFNDB6DDd1GZWAkmdF2oUlVjNDH7l7peZ5O8RUvE41JU8EoyrtRw39nTC43LXC7zW5blFDqBC328xw3D3ZrRMz15S28oLeJMn_8bkR0lhf5Vm1a5Q8tcgOHHIF5E52rxXpKnhHU902z7pKR0U3RB1vIiGn7rsR_5ewZyeL",
    ],
    "tubitak": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFpiU4wvmT_TI9CD6-G6GVjgxXHusPKn1A0mO6b8rENKyXKT3wjXt39NfVIaffE59c59FPUcXQMo-emIwhENWrek7PeRDqLLL_-cwUJD2NW54TbscpSEcKMA3zO8nvOBv2aPiP5s_b0cy8iq6E=",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFMonbBhMnup6G-Igb1fOwBEKxQXdt1m40p1cDAM2fwrAxtl5V74-d5GnLFAbpaDaEoxIfJdN66vzSETCtaSNraQ-xaQcckDEY-95fFLRpfnqYoWhJ9GGz4m68o1GERKvelAm5PKFTyWOqNvrIBwKd7Slmk6HLu-Hrr8gTq-rsxo-ZBetZgdCVdknrjEYP_FiIHMvSVGXIyV7_DZvtK8ZVRb1Ly2tX5_Yeo-g==",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGRzuigYCwXNUe7tkky5acjuk8YGjaeFxt9R1nmrokkgfAIw7Q6FZkXQK1OsGn1vXGBC4vSHPtfWvU7Ffe6GTvQ-Vkx9stUlBavh5W96jh9AMiiuua-R9tkFuo9fR_qlS05szrhvuXr8UBlsVHAWtmEQbdc_zdY3UymZ5HznXIVb7OhoYH3PdRvxyOnOT7v",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFyEyhlg92G-82Zim5uN4tOVONn9Ec79Fp53JfJkH8hLrI50BXlRKkmWeY3jno5wHjE0Ng3t-A8sHAGpC22LavRAvwNplKjE9qYOH043qQmAO1RXI2pMnPQJ7WlghcpeTkVnoLhS6btvWNHXAosDRsBR-FzdFkp3DRJm3OwHiWrfTaKgz22apdEUpW3GjJSzl4WKaeffJOxO2RHiMf3cM662Prl2",
    ],
    "kultur_turizm": [
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF4525jD4orya59PfW08YnrZYOtEriAxFQR4bG5pKqtvCBkQaSlaFLYx05-E9z2O4NM0EQC-xZi3NkdNLdvHDiL1ZjwWSfhs8Vz42ifKNslxB_m4ap2cv-eFbiVkWjlrUkYlYl0aBacpZ7P8yretx84",
        "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEXJGZ5EadO2N9HSOas5vpB49nrGlj7qGgq0ZS7kSYMFybPUMRpr1dQt4YjaHs1Yz41iwkF-KCqT_QRAIfL-wIclGTTu-ciu0idCiN8B_bcIWWzKH8wmvzLK5T5_wrYAQxmc8yKGhvIn5Dm",
    ],
    "ortaogretim": [
        "https://bilecikfenlisesi.meb.k12.tr/",
        "https://begl.meb.k12.tr/",
    ],
}

BAD = ["logo", "icon", "favicon", "avatar", "sprite", "svg", "gif", "flag", "bayrak", "ataturk", "cimer", "edevlet", "map.png"]


def good(u):
    ul = u.lower()
    return ul.startswith("http") and not any(b in ul for b in BAD) and not ul.endswith((".svg", ".ico", ".gif"))


def main():
    for slug, urls in SOURCES.items():
        sdir = os.path.join(CAND_DIR, slug)
        os.makedirs(sdir, exist_ok=True)
        print(f"\n=== [{slug}] ===")
        cands = []
        for u in urls:
            try:
                r = requests.get(u, headers=HDR, timeout=14, verify=False, allow_redirects=True)
                print(f"  {r.url[:80]} [{r.status_code}]")
                if r.status_code != 200:
                    continue
                soup = BeautifulSoup(r.text, "html.parser")
                for m in soup.find_all("meta", property="og:image"):
                    src = m.get("content", "").strip()
                    if src:
                        cands.append(urllib.parse.urljoin(r.url, src))
                for img in soup.find_all("img"):
                    for a in ("data-src", "data-original", "src", "data-lazy"):
                        s = img.get(a, "").strip()
                        if s and not s.startswith("data:"):
                            cands.append(urllib.parse.urljoin(r.url, s))
                            break
            except Exception as e:
                print(f"  err: {e}")

        seen = set()
        idx = 20
        cnt = 0
        for cu in cands:
            if cnt >= 5:
                break
            if cu in seen or not good(cu):
                continue
            seen.add(cu)
            try:
                ri = requests.get(cu, headers=HDR, timeout=14, verify=False, allow_redirects=True)
                if ri.status_code != 200 or len(ri.content) < 14000:
                    continue
                if "html" in ri.headers.get("Content-Type", "").lower():
                    continue
                im = Image.open(BytesIO(ri.content)).convert("RGB")
                w, h = im.size
                if w < 520 or h < 300 or (w / h) > 2.8 or (w / h) < 0.5:
                    continue
                idx += 1
                out_p = os.path.join(sdir, f"{idx}.jpg")
                im.save(out_p, "JPEG", quality=92)
                cnt += 1
                print(f"  SAVED {idx}.jpg ({w}x{h}) {cu[:90]}")
            except Exception:
                continue
        print(f"  -> added {cnt}")


if __name__ == "__main__":
    main()
