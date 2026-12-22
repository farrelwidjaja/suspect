import laporan from '../../ml/laporan.json' with { type: 'json' }

/** Angka uji dibaca langsung dari hasil pelatihan supaya halaman ini tidak bisa berbeda dengan ml/laporan.json. */
export const UJI = laporan

/** Aturan dan AI digabung, pada set 40 pesan bergaya baru. Dihitung ulang dan dicocokkan oleh tests/ai.test.ts. */
export const GABUNGAN = { penipuan: 20, ditandai: 19, aturanSaja: 7, asli: 20, dicurigai: 5, dituduhTinggi: 0 }

/** Pemeriksa tautan pada set uji tests/set-tautan.ts, hasil pengukuran pertama tanpa penyetelan. Dihitung ulang dan dicocokkan oleh tests/tautan.test.ts. */
export const UJI_TAUTAN = { resmi: 48, resmiRendah: 48, tiruan: 44, tiruanTinggi: 38, tiruanSedang: 4, tiruanRendah: 2, luar: 14, luarTinggi: 0, luarSedang: 2, domain: 52 }

export const LISENSI = { nama: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
export const REPO = 'https://github.com/farrelwidjaja/suspect'
export const SUMBER = [
  { rujukan: 'Rahmi, F. and Wibisono, Y. (2016). Aplikasi SMS Spam Filtering pada Android menggunakan Naive Bayes.', url: 'https://yudiwbs.wordpress.com/2018/08/05/dataset-klasifikasi-bahasa-indonesia-sms-spam-klasifikasi-teks-dengan-scikit-learn/' },
  { rujukan: 'Theodorus, A., Prasetyo, T. K., Hartono, R. and Suhartono, D. (2021). Short Message Service (SMS) Spam Filtering using Machine Learning in Bahasa Indonesia. EIConCIT 2021.', url: 'https://github.com/agustinustheo/sms-classifier-model' },
]
