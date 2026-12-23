"""Latih model bahasa Inggris dengan cara yang sama seperti model Indonesia di latih.py.

Pakai:  python ml/latih_inggris.py /path/ke/Dataset_5971.csv /path/ke/final_dataset_output.csv
Keluaran: ../src/lib/model.en.json, laporan_inggris.json, ../tests/model-acuan.en.json
Sumber data, lisensi, dan cara penyaringannya ada di ml/README.md.
"""
import collections, csv, html, json, pathlib, random, re, sys
import numpy as np
from sklearn.model_selection import StratifiedGroupKFold
import latih as L

SINI = pathlib.Path(__file__).parent
URL = re.compile(r"https?:?/{0,2}\S+|www\.\S+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|gl|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cc|tk|ml|ga|cf|gq|web|contoh|uk|gov|edu|au|nz|sg|za|cfd|sbs|buzz|fun|page)\b(?:/\S*)?", re.A)
UANG = re.compile(r"[$£€₹]\s?\d[\d.,]*(?:\s?(?:k|m|million|crore|lakh)\b)?|\b(?:rs|inr|usd|gbp|eur|aud|cad|ngn)\.?\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:dollars?|pounds?|euros?|rupees|usd|gbp|inr|usdt|btc)\b", re.A)


def ratakan_inggris(t: str) -> list[str]:
    """HARUS sama persis dengan ratakan(teks, 'en') di src/lib/model.ts."""
    t = t.lower().replace("phonenumber", " 081200000000 ")
    t = re.sub(r"\S*\.apk\b", " zapk ", t, flags=re.A)
    t = URL.sub(" zurl ", t)
    t = re.sub(r"(?<=[a-z])\.(?=[a-z])", "", t)
    t = UANG.sub(" zuang ", t)
    t = re.sub(r"\+?\d[\dx\s-]{7,}[\dx]", " ztelp ", t, flags=re.A)
    t = re.sub(r"\d+", " zangka ", t, flags=re.A)
    return re.findall(r"[a-z]+", t)


L.ratakan = ratakan_inggris

GANTI = {"URL": " https://situs.contoh/x ", "PHONE_NUMBER": " 07700900123 ", "EMAIL_ADDRESS": " ", "DATE_TIME": " ", "NAMED_ENTITY": " ", "LOCATION": " ", "NRP": " "}


def bersih(t: str) -> str:
    t = html.unescape(html.unescape(t)).replace("\\n", " ")
    t = re.sub(r"<([A-Z_]+)>", lambda m: GANTI.get(m[1], " 12345 "), t)
    return re.sub(r"\s+", " ", re.sub(r"<#>|<DECIMAL>|<TIME>", " 5 ", t)).strip()


# Laporan pengguna di dataset IMC 2025 juga memuat pemberitahuan asli. Yang polanya jelas pemberitahuan biasa dibuang dari data penipuan.
ASLI = re.compile(r"\b(?:otp|code|password|pin)\b[^.]{0,30}\b(?:is|:)\s*\d|\b(?:debited|credited|deposited|withdrawn|recharge|validity|main (?:account )?balance|data (?:pack|balance)|out for delivery|has been (?:delivered|dispatched|shipped)|was delivered|will be delivered|thank(?:s| you) for|thanking you|appointment|as requested|ref(?:erence)? no)\b", re.I)
TIPU = re.compile(r"\b(?:block|suspend|verify|kyc|pan card|locked|unusual|expire|claim|won|winner|unpaid|penalty|click)", re.I)


KERJA = re.compile(r"part[- ]?time|per day|a day|daily|salary|telegram|whatsapp|invest|bitcoin|crypto|you (?:have )?won|winner|selected", re.I)


def baca_imc(p):
    csv.field_size_limit(10**8)
    out = []
    for r in csv.DictReader(open(p, encoding="utf-8", errors="replace")):
        if r["language"] != "English" or r["scam_type"] in ("wrong number", ""): continue
        t = bersih(r["text"])
        # Golongan "spam" berisi banyak iklan biasa. Yang diambil hanya tawaran kerja, investasi, dan hadiah.
        if r["scam_type"] == "spam" and not KERJA.search(t): continue
        if len(ratakan_inggris(t)) < 6 or (ASLI.search(t) and not TIPU.search(t)): continue
        out.append((t, 1))
    return out


def batasi(data, maks=2, seluruh=3600):
    """Paling banyak dua pesan dengan awal yang sama, lalu diambil acak, supaya satu kampanye tidak menguasai data."""
    n, out = collections.Counter(), []
    acak = random.Random(11); data = data[:]; acak.shuffle(data)
    for t, y in data:
        k = " ".join(ratakan_inggris(t)[:4])
        if n[k] < maks: n[k] += 1; out.append((t, y))
    return out[:seluruh]


if __name__ == "__main__":
    mish = [(bersih(r["TEXT"]), int(r["LABEL"].lower() == "smishing")) for r in csv.DictReader(open(sys.argv[1], encoding="utf-8", errors="replace")) if r["LABEL"].lower() != "spam"]
    imc = batasi(L.unik(baca_imc(sys.argv[2])))
    nyata = L.unik(mish + imc)
    tulisan = L.unik(L.baca_tulisan(SINI / "pesan_inggris.txt"))
    T = [t for t, _ in nyata]; Y = np.array([y for _, y in nyata]); G = L.kelompok(T)
    lat, uji = next(StratifiedGroupKFold(5, shuffle=True, random_state=7).split(T, Y, G))
    tt, ty = [t for t, _ in tulisan], [y for _, y in tulisan]
    V = L.baca_tulisan(SINI / "validasi_inggris.txt"); VT, VY = [t for t, _ in V], [y for _, y in V]
    print("nyata", len(nyata), "penipuan", int(Y.sum()), "dari imc", len(imc), "| tulisan", len(tt), sum(ty))

    if "--banding" in sys.argv:
        print("maks  C  berat  f1_sms  f1_val  auc_val  tuduh_val")
        for maks, C, bt in ((4000, 3, 6), (8000, 3, 6), (8000, 10, 6), (8000, 1, 10), (8000, 3, 10), (8000, 10, 10), (8000, 3, 16)):
            skor = []; I = list(lat)
            for a, b in StratifiedGroupKFold(4, shuffle=True, random_state=3).split(I, Y[I], [G[i] for i in I]):
                k, m = L.latih([T[I[i]] for i in a] + tt, list(Y[I][a]) + ty, [1] * len(a) + [bt] * len(tt), maks=maks, C=C)
                skor.append(L.ukur(Y[I][b], m.predict_proba(L.matriks([T[I[i]] for i in b], k))[:, 1])["f1"])
            k, m = L.latih([T[i] for i in I] + tt, list(Y[I]) + ty, [1] * len(I) + [bt] * len(tt), maks=maks, C=C)
            v = L.ukur(VY, m.predict_proba(L.matriks(VT, k))[:, 1])
            print(maks, C, bt, round(float(np.mean(skor)), 3), v["f1"], v["auc"], v["salah_tuduh"], flush=True)
        sys.exit()

    MAKS, C, BERAT = 8000, 10, 10
    kamus, m = L.latih([T[i] for i in lat] + tt, list(Y[lat]) + ty, [1] * len(lat) + [BERAT] * len(tt), maks=MAKS, C=C)
    w = m.coef_[0]; skala = float(np.abs(w).max() / 127); q = np.round(w / skala).astype(int)
    peluang = lambda X: 1 / (1 + np.exp(-(X @ (q * skala) + m.intercept_[0])))
    f = sorted(((k, int(q[i])) for k, i in kamus.items()), key=lambda x: x[0])
    json.dump({"b": round(float(m.intercept_[0]), 5), "s": round(skala, 6), "f": "|".join(k for k, _ in f), "w": [v for _, v in f]}, open(SINI.parent / "src/lib/model.en.json", "w"), separators=(",", ":"))
    laporan = {"data_latih": {"nyata": len(lat), "tulisan_sendiri": len(tt)}, "uji_sms_nyata": L.ukur(Y[uji], peluang(L.matriks([T[i] for i in uji], kamus))), "fitur": int((q != 0).sum())}
    # uji_inggris_1.txt sudah pernah dilihat hasilnya sebelum data latih ditambah. uji_inggris_2.txt ditulis setelah model ini dikunci.
    for nama, berkas in (("uji_pertama", "uji_inggris_1.txt"), ("uji_modus_baru", "uji_inggris_2.txt")):
        p = SINI / berkas
        if not p.exists(): continue
        U = L.baca_tulisan(p); UT, UY = [t for t, _ in U], [y for _, y in U]
        laporan[nama] = L.ukur(UY, peluang(L.matriks(UT, kamus)))
        json.dump([[t, round(float(a), 4)] for t, a in zip(UT, peluang(L.matriks(UT, kamus)))], open(SINI.parent / "tests/model-acuan.en.json", "w"), ensure_ascii=False, indent=0)
        if "--salah" in sys.argv:
            for t, y, a in zip(UT, UY, peluang(L.matriks(UT, kamus))):
                if (a >= .5) != y: print(y, round(float(a), 2), t)
    json.dump(laporan, open(SINI / "laporan_inggris.json", "w"), indent=2)
    print(json.dumps(laporan, indent=2))
    if "--salah" in sys.argv:
        for i, a in zip(uji, peluang(L.matriks([T[i] for i in uji], kamus))):
            if (a >= .5) != Y[i]: print("  sms", Y[i], round(float(a), 2), T[i][:140])
