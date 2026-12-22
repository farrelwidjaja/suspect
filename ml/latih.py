"""Latih model pengenal penipuan yang berjalan di peramban.

Model: regresi logistik atas kata, pasangan kata, dan potongan huruf.
Keluaran: ../src/lib/model.json (bobot 8 bit) dan laporan.json (hasil uji).

Pakai:  python ml/latih.py /path/ke/dataset_sms_spam_v1.csv /path/ke/data.txt
Sumber data dan lisensinya ada di ml/README.md.
"""
import collections, csv, json, pathlib, re, sys
import numpy as np
from scipy.sparse import csr_matrix, diags
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedGroupKFold, cross_val_predict
from sklearn.metrics import precision_recall_fscore_support, roc_auc_score

SINI = pathlib.Path(__file__).parent
URL = re.compile(r"https?:?/{0,2}\S+|www\.\S+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|gl|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cc|tk|ml|ga|cf|gq|web|contoh)\b(?:/\S*)?", re.A)


def ratakan(t: str) -> list[str]:
    """Samakan bentuk pesan. HARUS sama persis dengan ratakan() di src/lib/model.ts."""
    t = t.lower().replace("phonenumber", " 081200000000 ")
    t = re.sub(r"\S*\.apk\b", " zapk ", t, flags=re.A)
    t = URL.sub(" zurl ", t)
    t = re.sub(r"(?<=[a-z])\.(?=[a-z])", "", t)
    t = re.sub(r"\brp\.?\s*[\d.,]+|\b\d+(?:[.,]\d+)?\s?(?:rb|ribu|jt|juta|milyar|miliar)\b", " zuang ", t, flags=re.A)
    t = re.sub(r"\+?\d[\dx\s-]{7,}[\dx]", " ztelp ", t, flags=re.A)
    t = re.sub(r"\d+", " zangka ", t, flags=re.A)
    return re.findall(r"[a-z]+", t)


def fitur(t: str) -> set[str]:
    k = ratakan(t)
    f = {"w " + a for a in k} | {f"b {a} {b}" for a, b in zip(k, k[1:])}
    for a in k:
        s = f"_{a}_"
        for n in (3, 4):
            f |= {"c " + s[i:i + n] for i in range(len(s) - n + 1)}
    return f


def matriks(teks, kamus):
    """Fitur biner dibagi akar jumlah fitur yang aktif."""
    baris, kolom = [], []
    for i, t in enumerate(teks):
        for f in fitur(t):
            if f in kamus:
                baris.append(i); kolom.append(kamus[f])
    X = csr_matrix((np.ones(len(baris)), (baris, kolom)), shape=(len(teks), len(kamus)))
    n = np.asarray(X.sum(1)).ravel()
    return diags(1 / np.sqrt(np.maximum(n, 1))) @ X


def baca_tulisan(p):
    out = []
    for l in open(p, encoding="utf-8"):
        if l[0] in "01": out.append((l[2:].strip(), int(l[0])))
    return out


def unik(data):
    lihat, out = set(), []
    for t, y in data:
        k = " ".join(ratakan(t))
        if k and k not in lihat: lihat.add(k); out.append((t, y))
    return out


def kelompok(teks):
    """Pesan massal yang nyaris kembar masuk kelompok sama, supaya tidak bocor ke set uji."""
    return [" ".join(ratakan(t)[:5]) for t in teks]


def latih(teks, y, berat=None, min_df=3, maks=8000, C=10.0):
    df = collections.Counter(f for t in teks for f in fitur(t))
    y = np.asarray(y)
    pos = collections.Counter(f for t, a in zip(teks, y) if a for f in fitur(t))
    # Pilih fitur yang paling membedakan kedua kelas (rasio log odds dikali cakupan)
    P, N = y.sum(), len(y) - y.sum()
    nilai = {f: abs(np.log((pos[f] + .5) / P) - np.log((n - pos[f] + .5) / N)) * np.sqrt(n) for f, n in df.items() if n >= min_df}
    kamus = {f: i for i, f in enumerate(sorted(nilai, key=lambda f: (-nilai[f], f))[:maks])}
    m = LogisticRegression(C=C, class_weight="balanced", max_iter=3000).fit(matriks(teks, kamus), y, sample_weight=berat)
    return kamus, m


def ukur(y, p, ambang=.5):
    y, p = np.asarray(y), np.asarray(p)
    a, b, c, _ = precision_recall_fscore_support(y, p >= ambang, average="binary", zero_division=0)
    return {"pesan": len(y), "penipuan": int(y.sum()), "presisi": round(float(a), 3), "tangkapan": round(float(b), 3), "f1": round(float(c), 3),
            "salah_tuduh": round(float(((p >= ambang) & (y == 0)).sum() / max(1, (y == 0).sum())), 3), "auc": round(float(roc_auc_score(y, p)), 3)}


if __name__ == "__main__":
    rahmi = [(r[0], int(r[1] == "1")) for r in list(csv.reader(open(sys.argv[1], encoding="utf-8")))[1:]]
    theo = [(l.split("<%>", 1)[1].strip(), int(l[0] == "2")) for l in open(sys.argv[2], encoding="utf-8") if "<%>" in l]
    nyata = unik(rahmi + theo)
    tulisan, uji_tulisan = unik(baca_tulisan(SINI / "pesan_modern.txt")), baca_tulisan(SINI / "uji_modern.txt")
    T = [t for t, _ in nyata]; Y = np.array([y for _, y in nyata]); G = kelompok(T)
    lat, uji = next(StratifiedGroupKFold(5, shuffle=True, random_state=7).split(T, Y, G))
    tt, ty = [t for t, _ in tulisan], [y for _, y in tulisan]
    UT, UY = [t for t, _ in uji_tulisan], [y for _, y in uji_tulisan]

    V = baca_tulisan(SINI / "validasi_modern.txt"); VT, VY = [t for t, _ in V], [y for _, y in V]
    if "--banding" in sys.argv:
        print("maks  C  berat  f1_sms  f1_modus_baru")
        for maks, C, bt in ((4000, 3, 1), (4000, 3, 3), (4000, 10, 1), (4000, 10, 2), (4000, 10, 4), (8000, 3, 3), (8000, 10, 3)):
            if True:
                skor = []
                L = list(lat); gl = [G[i] for i in L]
                for a, b in StratifiedGroupKFold(4, shuffle=True, random_state=3).split(L, Y[L], gl):
                    k, m = latih([T[L[i]] for i in a] + tt, list(Y[L][a]) + ty, [1] * len(a) + [bt] * len(tt), maks=maks, C=C)
                    skor.append(ukur(Y[L][b], m.predict_proba(matriks([T[L[i]] for i in b], k))[:, 1])["f1"])
                k, m = latih([T[i] for i in L] + tt, list(Y[L]) + ty, [1] * len(L) + [bt] * len(tt), maks=maks, C=C)
                v = ukur(VY, m.predict_proba(matriks(VT, k))[:, 1])
                print(maks, C, bt, round(float(np.mean(skor)), 3), v["f1"], v["auc"])
        sys.exit()

    kamus, m = latih([T[i] for i in lat] + tt, list(Y[lat]) + ty, [1] * len(lat) + [3] * len(tt))
    w = m.coef_[0]; skala = float(np.abs(w).max() / 127)
    q = np.round(w / skala).astype(int)
    # Uji memakai bobot 8 bit yang benar-benar dikirim ke peramban
    peluang = lambda X: 1 / (1 + np.exp(-(X @ (q * skala) + m.intercept_[0])))
    laporan = {
        "data_latih": {"nyata": len(lat), "tulisan_sendiri": len(tt)},
        "uji_sms_nyata": ukur(Y[uji], peluang(matriks([T[i] for i in uji], kamus))),
        "uji_modus_baru": ukur(UY, peluang(matriks(UT, kamus))),
        "fitur": int((q != 0).sum()),
    }
    json.dump(laporan, open(SINI / "laporan.json", "w"), indent=2)
    print(json.dumps(laporan, indent=2))
    # Kunci dikelompokkan per bobot supaya berkasnya kecil
    f = sorted(((k, int(q[i])) for k, i in kamus.items()), key=lambda x: x[0])
    json.dump({"b": round(float(m.intercept_[0]), 5), "s": round(skala, 6), "f": "|".join(k for k, _ in f), "w": [v for _, v in f]},
              open(SINI.parent / "src/lib/model.json", "w"), separators=(",", ":"))
    json.dump([[t, round(float(p), 4)] for t, p in zip(UT, peluang(matriks(UT, kamus)))], open(SINI.parent / "tests/model-acuan.json", "w"), ensure_ascii=False, indent=0)
    if "--salah" in sys.argv:
        for t, y, p in zip(UT, UY, peluang(matriks(UT, kamus))):
            if (p >= .5) != y: print(y, round(float(p), 2), t)
        P = peluang(matriks([T[i] for i in uji], kamus))
        for i, p in zip(uji, P):
            if (p >= .5) != Y[i]: print("  sms", Y[i], round(float(p), 2), T[i][:130])
