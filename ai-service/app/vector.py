def vector_literal(values: list[float]) -> str:
    return "[" + ",".join(str(value) for value in values) + "]"
