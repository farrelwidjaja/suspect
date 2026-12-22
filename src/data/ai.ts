import laporan from '../../ml/laporan.json' with { type: 'json' }
import laporanInggris from '../../ml/laporan_inggris.json' with { type: 'json' }

/** Angka uji dibaca langsung dari hasil pelatihan supaya halaman ini tidak bisa berbeda dengan ml/laporan.json. */
export const UJI = laporan
export const UJI_EN = laporanInggris

/** Aturan dan AI digabung, pada set 40 pesan bergaya baru. Dihitung ulang dan dicocokkan oleh tests/ai.test.ts. */
export const GABUNGAN = { penipuan: 20, ditandai: 19, aturanSaja: 7, asli: 20, dicurigai: 5, dituduhTinggi: 0 }

/** Aturan dan AI digabung untuk bahasa Inggris, pada ml/uji_inggris_2.txt yang ditulis setelah modelnya dikunci. */
export const GABUNGAN_EN = { penipuan: 30, ditandai: 24, aturanSaja: 11, asli: 30, dicurigai: 2, dituduhTinggi: 0 }

/** Pemeriksa tautan pada set baru fase 6, hasil pengukuran pertama tanpa penyetelan. Dihitung ulang dan dicocokkan oleh tests/tautan.test.ts. */
export const UJI_TAUTAN = { tiruan: 43, tiruanBahaya: 37, tiruanHati: 6, tiruanResmi: 0, luar: 30, luarBahaya: 1, luarHati: 29, pendek: 10, pendekHati: 10, resmi: 82, resmiResmi: 82 }

export const LISENSI = { nama: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
export const REPO = 'https://github.com/farrelwidjaja/suspect'
export const SUMBER: Record<'id' | 'en', { rujukan: string; url: string; lisensi: string }[]> = { id: [
  { rujukan: 'Rahmi, F. and Wibisono, Y. (2016). Aplikasi SMS Spam Filtering pada Android menggunakan Naive Bayes.', url: 'https://yudiwbs.wordpress.com/2018/08/05/dataset-klasifikasi-bahasa-indonesia-sms-spam-klasifikasi-teks-dengan-scikit-learn/', lisensi: 'CC BY-SA 4.0' },
  { rujukan: 'Theodorus, A., Prasetyo, T. K., Hartono, R. and Suhartono, D. (2021). Short Message Service (SMS) Spam Filtering using Machine Learning in Bahasa Indonesia. EIConCIT 2021.', url: 'https://github.com/agustinustheo/sms-classifier-model', lisensi: 'CC BY-SA 4.0' },
], en: [
  { rujukan: 'Agarwal, S., Papasavva, A., Suarez-Tangil, G. and Vasek, M. (2025). Fishing for Smishing: Understanding SMS Phishing Infrastructure and Strategies by Mining Public User Reports. ACM IMC 2025.', url: 'https://github.com/reportsmishing/Smishing-Dataset-IMC25', lisensi: 'CC BY 4.0' },
  { rujukan: 'Mishra, S. and Soni, D. (2022). SMS Phishing Dataset for Machine Learning and Pattern Recognition. Mendeley Data, V1.', url: 'https://data.mendeley.com/datasets/f45bkkt8pr/1', lisensi: 'CC BY 4.0' },
] }
