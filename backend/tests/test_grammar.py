from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"


def test_grammar_endpoint_returns_issues_and_corrected_text():
    text = "Teh quick fox saw a elephant."
    resp = client.post("/api/grammar", json={"text": text})
    assert resp.status_code == 200
    data = resp.json()
    assert data["issue_count"] >= 2
    assert len(data["issues"]) == data["issue_count"]

    first = data["issues"][0]
    assert set(first.keys()) >= {"message", "error_type", "offset", "length", "suggestions"}
    assert "The quick" in data["corrected_text"]
    assert "an elephant" in data["corrected_text"]


def test_grammar_validation_rejects_blank():
    resp = client.post("/api/grammar", json={"text": "   "})
    assert resp.status_code == 422
