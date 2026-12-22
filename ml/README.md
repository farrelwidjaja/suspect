# Scam classifier

A logistic regression over binary features (words, word pairs, and 3 to 4 letter fragments), scaled by the square root of the number of active features. The 8,000 most discriminative features are kept and the weights are stored as 8-bit integers in `../src/lib/model.json`.

A linear model was chosen on purpose. It suits a dataset of this size, runs instantly on an old phone, and every prediction can be traced back to words.

## Data

| Source | Use | Licence |
| --- | --- | --- |
| Rahmi, F. and Wibisono, Y. (2016). *Aplikasi SMS Spam Filtering pada Android menggunakan Naive Bayes*. Unpublished manuscript. [Dataset page](https://yudiwbs.wordpress.com/2018/08/05/dataset-klasifikasi-bahasa-indonesia-sms-spam-klasifikasi-teks-dengan-scikit-learn/) | Training and test | CC BY-SA 4.0 |
| Theodorus, A., Prasetyo, T. K., Hartono, R. and Suhartono, D. (2021). *Short Message Service (SMS) Spam Filtering using Machine Learning in Bahasa Indonesia*. EIConCIT 2021. [Repository](https://github.com/agustinustheo/sms-classifier-model) | Training and test | CC BY-SA 4.0 |
| `pesan_modern.txt`, written for this project | Training | same as this repository |
| `validasi_modern.txt`, written for this project | Choosing settings | same as this repository |
| `uji_modern.txt`, written for this project | Final test | same as this repository |

The two research datasets are not copied into this repository. `../src/lib/model.json` is derived from them and is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Labels: "fraud" (Rahmi and Wibisono) and "spam" (Theodorus et al.) count as scams. Normal messages and promotions count as genuine.

## Method

1. Remove duplicates, leaving 2,524 real messages.
2. Hold out one fifth for testing. Messages that start the same way stay on the same side of the split, so near-copies of a mass message cannot leak into the test.
3. Choose settings by cross-validation on the training part and on `validasi_modern.txt`.
4. Write `uji_modern.txt` after the settings were fixed, then measure with the 8-bit weights that ship to the browser. Results are in `laporan.json`. A later fix that made Python and the browser clean text identically moved recall on this set from 90% to 95%.

`../tests/model-acuan.json` holds the Python predictions. The test suite checks that the browser version gives the same numbers.

## Limits

- The real SMS date from 2016 to 2019. Newer tricks are covered only by messages written for this project.
- The "spam" label in one dataset also includes unsolicited sales messages, so the model is wary of hard selling.
- Genuine requests for money or account numbers between people who know each other are the most common false alarm.
- The way the AI and the rules are combined was adjusted once after seeing a first combined result on `uji_modern.txt`, so the combined figure of 19 out of 20 is on the optimistic side. The AI-only figures did not depend on that change.

## Retrain

```bash
pip install scikit-learn scipy numpy
python ml/latih.py path/to/dataset_sms_spam_v1.csv path/to/data.txt
npm test
```
