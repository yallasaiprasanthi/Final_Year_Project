# FER-2013 Dataset Setup

## Download

1. Go to: https://www.kaggle.com/datasets/msambare/fer2013
2. Download the dataset (requires a free Kaggle account)

## Option A — CSV format

Place `fer2013.csv` directly in this `dataset/` folder:

```
emotion-tutor/
└── dataset/
    └── fer2013.csv
```

The CSV has columns: `emotion` (int 0–6), `pixels` (space-separated pixel values), `Usage` (Training/PublicTest/PrivateTest).

## Option B — Image folder format

Extract the archive so the structure looks like:

```
emotion-tutor/
└── dataset/
    ├── train/
    │   ├── angry/
    │   ├── disgust/
    │   ├── fear/
    │   ├── happy/
    │   ├── neutral/
    │   ├── sad/
    │   └── surprise/
    └── test/
        └── (same structure)
```

## Train the model

```bash
cd emotion-tutor
python backend/models/train.py
```

The trained model will be saved to `backend/models/saved_model/mobilenetv2_fer.h5`.

## Emotion class mapping

| Index | Emotion  |
|-------|----------|
| 0     | angry    |
| 1     | disgust  |
| 2     | fear     |
| 3     | happy    |
| 4     | neutral  |
| 5     | sad      |
| 6     | surprise |

## Notes

- Training on CPU takes ~2–4 hours for full FER-2013 (~35,000 images)
- Target accuracy: 72–75% on test set
- The app works without a trained model (falls back to random weights for demo)
