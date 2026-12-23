# Scam classifiers

Two models built the same way, one for Indonesian (`latih.py`) and one for English (`latih_inggris.py`). Each is a logistic regression over binary features (words, word pairs, and 3 to 4 letter fragments), scaled by the square root of the number of active features. The 8,000 most discriminative features are kept and the weights are stored as 8-bit integers in `../src/lib/model.json` and `../src/lib/model.en.json`.

A linear model was chosen on purpose. It suits a dataset of this size, runs instantly on an old phone, and every prediction can be traced back to words.

## Indonesian model

### Data

| Source | Use | Licence |
| --- | --- | --- |
| Rahmi, F. and Wibisono, Y. (2016). *Aplikasi SMS Spam Filtering pada Android menggunakan Naive Bayes*. Unpublished manuscript. [Dataset page](https://yudiwbs.wordpress.com/2018/08/05/dataset-klasifikasi-bahasa-indonesia-sms-spam-klasifikasi-teks-dengan-scikit-learn/) | Training and test | CC BY-SA 4.0 |
| Theodorus, A., Prasetyo, T. K., Hartono, R. and Suhartono, D. (2021). *Short Message Service (SMS) Spam Filtering using Machine Learning in Bahasa Indonesia*. EIConCIT 2021. [Repository](https://github.com/agustinustheo/sms-classifier-model) | Training and test | CC BY-SA 4.0 |
| `pesan_modern.txt`, written for this project | Training | same as this repository |
| `validasi_modern.txt`, written for this project | Choosing settings | same as this repository |
| `uji_modern.txt`, written for this project | Final test | same as this repository |

The two research datasets are not copied into this repository. `../src/lib/model.json` is derived from them and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Labels: "fraud" (Rahmi and Wibisono) and "spam" (Theodorus et al.) count as scams. Normal messages and promotions count as genuine.

### Method

1. Remove duplicates, leaving 2,524 real messages.
2. Hold out one fifth for testing. Messages that start the same way stay on the same side of the split, so near-copies of a mass message cannot leak into the test.
3. Choose settings by cross-validation on the training part and on `validasi_modern.txt`.
4. Write `uji_modern.txt` after the settings were fixed, then measure with the 8-bit weights that ship to the browser. Results are in `laporan.json`. A later fix that made Python and the browser clean text identically moved recall on this set from 90% to 95%.

`../tests/model-acuan.json` holds the Python predictions. The test suite checks that the browser version gives the same numbers.

### Limits

- The real SMS date from 2016 to 2019. Newer tricks are covered only by messages written for this project.
- The "spam" label in one dataset also includes unsolicited sales messages, so the model is wary of hard selling.
- Genuine requests for money or account numbers between people who know each other are the most common false alarm.
- The way the AI and the rules are combined was adjusted once after seeing a first combined result on `uji_modern.txt`, so the combined figure of 19 out of 20 is on the optimistic side. The AI-only figures did not depend on that change.

## English model

### Data

| Source | Use | Licence |
| --- | --- | --- |
| Agarwal, S., Papasavva, A., Suarez-Tangil, G. and Vasek, M. (2025). *Fishing for Smishing: Understanding SMS Phishing Infrastructure and Strategies by Mining Public User Reports*. ACM IMC 2025. [Dataset](https://github.com/reportsmishing/Smishing-Dataset-IMC25) | Scams, training and test | CC BY 4.0 |
| Mishra, S. and Soni, D. (2022). *SMS Phishing Dataset for Machine Learning and Pattern Recognition*. Mendeley Data, V1, [doi:10.17632/f45bkkt8pr.1](https://data.mendeley.com/datasets/f45bkkt8pr/1) | Genuine messages and scams, training and test | CC BY 4.0 |
| `pesan_inggris.txt`, written for this project | Training | same as this repository |
| `validasi_inggris.txt`, written for this project | Choosing settings | same as this repository |
| `uji_inggris_1.txt` and `uji_inggris_2.txt`, written for this project | Tests | same as this repository |

The research datasets are not copied into this repository. `../src/lib/model.en.json` is derived from them and is shared under CC BY-SA 4.0.

Changes made to the data: placeholders such as `<URL>` were replaced with neutral text, the "spam" label of the Mishra and Soni data was left out because it mixes advertising with scams, and only English rows of the Agarwal et al. data were used. That dataset collects user reports, and some of them are genuine notices. Rows that look like ordinary notices (delivered parcels, credited accounts, one-time codes) were removed by a pattern in `latih_inggris.py`, "wrong number" rows were left out, and at most two messages with the same opening were kept, then 3,600 were sampled.

### Method

1. The same split by message opening, the same features and the same 8-bit weights as the Indonesian model.
2. Settings chosen by cross-validation and on `validasi_inggris.txt`.
3. First model locked, then `uji_inggris_1.txt` written and measured once: rules and AI together flagged 21 of 30 scams.
4. More conversational examples were added to the training data because of that result, so `uji_inggris_1.txt` no longer counts as unseen. The settings were chosen again on the validation file and the model was locked again.
5. `uji_inggris_2.txt` written after that and measured once: 24 of 30 scams flagged, 2 of 30 genuine messages marked "be suspicious", none marked "high risk". This is the figure shown in the app. Nothing was tuned afterwards. The commit history shows the order.

`../tests/model-acuan.en.json` holds the Python predictions, and the test suite checks that the browser gives the same numbers.

### Limits

- The scams are recent and the genuine SMS are mostly from the 2000s, so part of the real-SMS score comes from telling the two periods apart. Modern genuine messages are covered only by messages written for this project. Trust the newer-style figures.
- The user reports were filtered automatically, so some labels are still wrong.
- Scams that sound like ordinary chat are missed most often.
- Both newer-style test sets are small and were written by the project author.

## Retrain

```bash
pip install scikit-learn scipy numpy
python ml/latih.py path/to/dataset_sms_spam_v1.csv path/to/data.txt
python ml/latih_inggris.py path/to/Dataset_5971.csv path/to/final_dataset_output.csv
npm test
```
