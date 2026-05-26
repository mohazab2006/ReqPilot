from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Requirements AI Service"
    database_url: str = "postgresql://requirements:requirements@localhost:5433/requirements"
    ollama_base_url: str = "http://localhost:11434"
    ai_chat_model: str = "llama3.2:3b"
    ai_embedding_model: str = "nomic-embed-text"
    ai_embedding_dimensions: int = 768

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
