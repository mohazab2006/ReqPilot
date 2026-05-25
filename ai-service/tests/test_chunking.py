from app.chunking import chunk_text, estimate_tokens


def test_chunk_text_returns_empty_for_blank_text():
    assert chunk_text("   \n\t ") == []


def test_chunk_text_splits_long_text_with_overlap():
    text = "a" * 30
    chunks = chunk_text(text, max_chars=10, overlap_chars=2)

    assert chunks == ["a" * 10, "a" * 10, "a" * 10, "a" * 6]


def test_estimate_tokens_is_at_least_one():
    assert estimate_tokens("abc") == 1
