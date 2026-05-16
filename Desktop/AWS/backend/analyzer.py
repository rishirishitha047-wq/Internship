"""
Emotion Analyzer — TF-IDF + Logistic Regression
Trains on first run and saves model to backend/model/ via joblib.
"""

import os
import re
import string
import joblib
import nltk
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# Download NLTK data silently on first run
for _pkg in ("stopwords", "punkt"):
    try:
        nltk.data.find(f"corpora/{_pkg}" if _pkg == "stopwords" else f"tokenizers/{_pkg}")
    except LookupError:
        nltk.download(_pkg, quiet=True)

from nltk.corpus import stopwords

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")
PIPELINE_PATH = os.path.join(MODEL_DIR, "emotion_pipeline.joblib")

EMOTIONS = ["Happy", "Sad", "Angry", "Relaxed", "Neutral"]

# ---------------------------------------------------------------------------
# Training data — ~20 samples per emotion
# ---------------------------------------------------------------------------
TRAINING_DATA = {
    "Happy": [
        "I feel amazing today everything is going great",
        "I am so happy and excited about life",
        "Today is a wonderful day full of joy",
        "I feel on top of the world nothing can stop me",
        "Life is beautiful and I am grateful for everything",
        "I just got great news and I am thrilled",
        "Everything is perfect I could not be happier",
        "I am bursting with joy and positivity",
        "What a fantastic day I feel so alive",
        "I am overjoyed and full of energy",
        "Feeling blessed and happy today",
        "I am ecstatic about the good things happening",
        "Pure happiness is what I feel right now",
        "I feel cheerful and optimistic about the future",
        "Today is my best day ever I am so glad",
        "I feel delighted and full of laughter",
        "Everything makes me smile today",
        "I am in a great mood and loving life",
        "Feeling joyful and content with everything",
        "I feel wonderful and full of positive energy",
    ],
    "Sad": [
        "I feel so sad and empty inside",
        "Everything feels hopeless and I am crying",
        "I miss someone so much it hurts",
        "I feel lonely and nobody understands me",
        "My heart is broken and I feel devastated",
        "I am depressed and nothing makes me happy",
        "I feel like crying all the time",
        "Life feels meaningless and I am lost",
        "I am grieving and feeling deep sorrow",
        "I feel down and cannot stop thinking about the past",
        "I am heartbroken and feeling very low",
        "Everything reminds me of what I lost",
        "I feel melancholy and blue today",
        "I am overwhelmed with sadness",
        "I feel like I am drowning in sorrow",
        "Nothing brings me joy anymore I feel numb",
        "I am tearful and feeling very unhappy",
        "I feel despondent and without hope",
        "My mood is very low and I feel miserable",
        "I am feeling gloomy and cannot cheer up",
    ],
    "Angry": [
        "I am so angry I could scream",
        "This is absolutely infuriating and I am furious",
        "I feel rage building up inside me",
        "I am livid about what happened today",
        "Everything is making me angry and frustrated",
        "I want to punch something I am so mad",
        "I feel intense anger and cannot calm down",
        "I am outraged by the injustice I witnessed",
        "I feel hostile and aggressive right now",
        "I am seething with anger and resentment",
        "I feel irritated and annoyed by everything",
        "I am boiling with rage and frustration",
        "I feel wrathful and ready to explode",
        "I am enraged and cannot control my temper",
        "I feel bitter and resentful about the situation",
        "I am furious and nothing is going right",
        "I feel aggressive and confrontational today",
        "I am incensed by the unfair treatment I received",
        "I feel hot with anger and indignation",
        "I am mad as hell and not going to take it anymore",
    ],
    "Relaxed": [
        "I feel calm and peaceful right now",
        "Everything is serene and I am at ease",
        "I feel tranquil and completely relaxed",
        "I am chilling out and feeling very mellow",
        "I feel a deep sense of peace and contentment",
        "I am unwinding and letting go of all stress",
        "I feel soothed and comfortable in this moment",
        "I am in a state of blissful relaxation",
        "I feel gentle and at harmony with everything",
        "I am meditating and feeling very centered",
        "I feel laid back and without a care in the world",
        "I am resting and feeling completely at ease",
        "I feel a quiet joy and inner stillness",
        "I am breathing deeply and feeling very calm",
        "I feel unhurried and perfectly content",
        "I am enjoying a slow peaceful afternoon",
        "I feel serene and free from worry",
        "I am in a tranquil state of mind",
        "I feel relaxed and gently happy",
        "I am at peace with myself and the world",
    ],
    "Neutral": [
        "I feel okay nothing special today",
        "I am just going through my normal routine",
        "I feel neither happy nor sad just neutral",
        "Today is an average day nothing exciting",
        "I feel indifferent and just going with the flow",
        "I am not particularly emotional right now",
        "I feel balanced and steady today",
        "I am just existing and feeling normal",
        "I feel fine I guess nothing to complain about",
        "I am in a neutral state of mind today",
        "I feel moderate and unremarkable today",
        "I am just doing my thing feeling okay",
        "I feel stable and without strong emotions",
        "I am going about my day feeling alright",
        "I feel so-so not great not terrible",
        "I am feeling pretty average today",
        "I feel calm but not particularly happy or sad",
        "I am just here feeling nothing in particular",
        "I feel ordinary and unremarkable today",
        "I am in a steady neutral mood right now",
    ],
}


def _build_corpus():
    texts, labels = [], []
    for emotion, samples in TRAINING_DATA.items():
        for sample in samples:
            texts.append(sample)
            labels.append(emotion)
    return texts, labels


_STOP_WORDS = set(stopwords.words("english"))


def preprocess(text: str) -> str:
    """Lowercase, remove punctuation, strip stopwords."""
    text = text.lower()
    text = re.sub(r"[%s]" % re.escape(string.punctuation), " ", text)
    tokens = text.split()
    tokens = [t for t in tokens if t not in _STOP_WORDS and len(t) > 1]
    return " ".join(tokens)


class Analyzer:
    def __init__(self):
        self._pipeline = None  # type: Pipeline | None

    # ------------------------------------------------------------------
    def load_or_train(self):
        os.makedirs(MODEL_DIR, exist_ok=True)
        if os.path.exists(PIPELINE_PATH):
            self._pipeline = joblib.load(PIPELINE_PATH)
        else:
            self._train()
            self._save()

    # ------------------------------------------------------------------
    def predict(self, text: str) -> dict:
        if self._pipeline is None:
            raise RuntimeError("Analyzer not initialized. Call load_or_train() first.")
        cleaned = preprocess(text)
        emotion = self._pipeline.predict([cleaned])[0]
        proba = self._pipeline.predict_proba([cleaned])[0]
        confidence = float(max(proba))
        return {"emotion": emotion, "confidence": round(confidence, 4)}

    # ------------------------------------------------------------------
    def _train(self):
        texts, labels = _build_corpus()
        cleaned = [preprocess(t) for t in texts]
        self._pipeline = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=5000)),
            ("clf", LogisticRegression(max_iter=1000, C=1.0, solver="lbfgs", multi_class="multinomial")),
        ])
        self._pipeline.fit(cleaned, labels)

    def _save(self):
        joblib.dump(self._pipeline, PIPELINE_PATH)

    def _load(self):
        self._pipeline = joblib.load(PIPELINE_PATH)
