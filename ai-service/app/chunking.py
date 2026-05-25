def chunk_text(text: str, max_chars: int = 1600, overlap_chars: int = 200) -> list[str]:
    clean_text = " ".join(text.split())
    if not clean_text:
        return []

    chunks: list[str] = []
    start = 0

    while start < len(clean_text):
        end = min(start + max_chars, len(clean_text))
        chunk = clean_text[start:end].strip()
        if chunk:
            chunks.append(chunk)

        if end == len(clean_text):
            break

        start = max(0, end - overlap_chars)

    return chunks


def estimate_tokens(text: str) -> int:
    # Rough but stable estimate for MVP indexing metadata.
    return max(1, len(text) // 4)
