from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_similarity_very_similar():
    text = "FastAPI builds lightweight Python APIs. TextRank summarizes long articles quickly."
    resp = client.post("/api/similarity", json={"text1": text, "text2": text})
    assert resp.status_code == 200
    data = resp.json()
    assert data["tfidf_cosine_similarity"] == 1.0
    assert data["jaccard_similarity"] == 1.0
    assert data["overall_similarity_percentage"] == 100.0
    assert data["verdict"] == "Very Similar"
    assert "fastapi" in data["common_words"]


def test_similarity_somewhat_similar():
    t1 = "Running NLP pipelines on a laptop CPU keeps hardware costs low and fast."
    t2 = "Local NLP pipelines on a standard CPU deliver fast results without GPU costs."
    resp = client.post("/api/similarity", json={"text1": t1, "text2": t2})
    assert resp.status_code == 200
    data = resp.json()
    assert 0.0 < data["tfidf_cosine_similarity"] < 1.0
    assert 0.0 < data["jaccard_similarity"] < 1.0
    assert data["verdict"] in {"Somewhat Similar", "Very Similar"}
    assert "cpu" in data["common_words"]


def test_similarity_different():
    t1 = "Quantum physics studies subatomic particles and wave-particle duality."
    t2 = "Sourdough baking relies on wild yeast fermentation and oven steam."
    resp = client.post("/api/similarity", json={"text1": t1, "text2": t2})
    assert resp.status_code == 200
    data = resp.json()
    assert data["overall_similarity_percentage"] < 30.0
    assert data["verdict"] == "Different"
    assert data["common_words"] == []


def test_similarity_validation_rejects_blank():
    resp = client.post("/api/similarity", json={"text1": "Hello world", "text2": "   "})
    assert resp.status_code == 422
