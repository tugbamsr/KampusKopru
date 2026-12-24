"""Generate natural Turkish neural voiceover clips + subtitle timings using edge-tts."""
import asyncio
import json
import os
import edge_tts

# Broadcast-quality natural Turkish voice
VOICE = "tr-TR-EmelNeural"
RATE = "+14%"

OUT_DIR = os.path.join(os.path.dirname(__file__), "audio")
os.makedirs(OUT_DIR, exist_ok=True)

# Punchy, Reels/Shorts-paced Turkish script (~58-63 seconds total!)
SCENES = [
    {
        "id": "scene1",
        "tts": "Bir üniversiteyi sadece kampüs duvarları mı oluşturur? Dijital çağda kesinlikle hayır!",
        "display": "Bir üniversiteyi sadece kampüs duvarları mı oluşturur? Dijital çağda kesinlikle hayır!",
    },
    {
        "id": "scene2",
        "tts": "2007'den beri büyüyen Bilecik Şeyh Edebali Üniversitesi; 11 fakültesi, 20 bini aşkın öğrencisi ve Gülümbe Kampüsü'ndeki Yönetim Bilişim Sistemleri bölümüyle geleceğin dijital gücünü yetiştiriyor.",
        "display": "2007'den beri büyüyen Bilecik Şeyh Edebali Üniversitesi; 11 fakültesi, 20.000+ öğrencisi ve Gülümbe'deki YBS bölümüyle geleceğin dijital gücünü yetiştiriyor.",
    },
    {
        "id": "scene3",
        "tts": "Mezunlarımız, Valilik, Belediye, Bilecik TSO, BEBKA, OSB'ler ve TÜBİTAK... Sizler bizim için sadece dış çevre değil; en güçlü dış paydaşlarımızsınız.",
        "display": "Mezunlarımız, Valilik, Belediye, Bilecik TSO, BEBKA, OSB'ler ve TÜBİTAK... Sizler en güçlü dış paydaşlarımızsınız.",
    },
    {
        "id": "scene4",
        "tts": "BEBKA destekli girişimcilik merkezimiz, Siber Vatan programı ve sanayi odaklı Ar-Ge ile bilgi sınıfta kalmıyor; şehrimizin ekonomisine değer katıyor.",
        "display": "BEBKA destekli girişimcilik merkezimiz, Siber Vatan programı ve sanayi odaklı Ar-Ge ile bilgi sınıfta kalmıyor; şehrimize değer katıyor.",
    },
    {
        "id": "scene5",
        "tts": "Dijital çağda paydaş ilişkileri; güven, iletişim ve ortak değer demektir. Biz YBS öğrencileri de üniversiteyle iş dünyası arasında dijital köprü kuran nesiliz.",
        "display": "Dijital çağda paydaş ilişkileri; güven, iletişim ve ortak değer demektir. Biz YBS öğrencileri, iş dünyasıyla dijital köprü kuran nesiliz.",
    },
    {
        "id": "scene6",
        "tts": "İlim ve fen için kayıt ve şart yoktur. Aynı şehirde değil, aynı hedefte buluşalım!",
        "display": "İlim ve fen için kayıt ve şart yoktur. Aynı şehirde değil, aynı hedefte buluşalım!",
    },
    {
        "id": "scene7",
        "tts": "Ortak projeler, staj ve iş birlikleri için Bilecik Şeyh Edebali Üniversitesi YBS sizleri bekliyor. Bilecik'in yarınlarını birlikte kodlayalım!",
        "display": "Ortak projeler, staj ve iş birlikleri için BŞEÜ YBS sizleri bekliyor. Bilecik'in yarınlarını birlikte kodlayalım!",
    },
]


async def synth_scene(scene: dict) -> dict:
    mp3_path = os.path.join(OUT_DIR, f"{scene['id']}.mp3")
    comm = edge_tts.Communicate(scene["tts"], VOICE, rate=RATE)
    word_marks = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                word_marks.append(
                    {
                        "type": chunk["type"],
                        "offset": chunk["offset"] / 10_000_000.0,
                        "duration": chunk["duration"] / 10_000_000.0,
                        "text": chunk["text"],
                    }
                )
    return {
        "id": scene["id"],
        "audio_file": mp3_path,
        "display": scene["display"],
        "tts": scene["tts"],
        "marks": word_marks,
    }


async def main():
    results = []
    for s in SCENES:
        print(f"Synthesizing {s['id']}...")
        info = await synth_scene(s)
        results.append(info)
    meta_path = os.path.join(OUT_DIR, "vo_meta.json")
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)
    print(f"Saved metadata to {meta_path}")


if __name__ == "__main__":
    asyncio.run(main())
