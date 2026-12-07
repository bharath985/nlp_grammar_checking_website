from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


SAMPLE_TEXT = (
    "Natural language processing helps computers analyze human language. "
    "Graph-based extractive algorithms like TextRank rank sentences by centrality. "
    "Running these algorithms on a standard laptop CPU requires no GPU hardware. "
    "Users save reading time by turning long reports into concise briefs. "
    "Short summaries highlight key claims while keeping original wording intact. "
    "Medium and long summaries retain additional supporting context and detail."
)


def test_summarize_short_medium_long():
    short_resp = client.post("/api/summarize", json={"text": SAMPLE_TEXT, "length": "short"})
    medium_resp = client.post("/api/summarize", json={"text": SAMPLE_TEXT, "length": "medium"})
    long_resp = client.post("/api/summarize", json={"text": SAMPLE_TEXT, "length": "long"})

    assert short_resp.status_code == 200
    assert medium_resp.status_code == 200
    assert long_resp.status_code == 200

    s_data = short_resp.json()
    m_data = medium_resp.json()
    l_data = long_resp.json()

    assert s_data["original_word_count"] == m_data["original_word_count"] == l_data["original_word_count"]
    assert 0 < s_data["summary_word_count"] <= m_data["summary_word_count"] <= l_data["summary_word_count"]
    assert 0.0 < s_data["compression_ratio"] <= 1.0
    assert s_data["length"] == "short"


def test_summarize_validation_rejects_invalid_length_and_blank():
    assert client.post("/api/summarize", json={"text": SAMPLE_TEXT, "length": "tiny"}).status_code == 422
    assert client.post("/api/summarize", json={"text": "  ", "length": "short"}).status_code == 422
