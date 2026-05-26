"use client";

import { FormEvent, useMemo, useState } from "react";
import { askAi, ingestArtifacts } from "@/app/lib/api";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type AiChatProps = {
  variant: "home" | "panel";
  onContextStatusChange?: (status: AiContextStatus) => void;
};

export type AiContextStatus = "not-synced" | "syncing" | "ready" | "empty" | "error";

const starterPrompts = [
  "Summarize current artifacts",
  "Find missing traceability",
  "Suggest next review",
];

export default function AiChat({ variant, onContextStatusChange }: AiChatProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask me about requirements, artifact history, traceability, or project context.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isIndexing, setIsIndexing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasStartedChat = messages.some((message) => message.role === "user");

  const title = useMemo(
    () => (variant === "home" ? "Ask about this project" : "Project AI"),
    [variant]
  );

  async function sendQuestion(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || isLoading) {
      return;
    }

    setError(null);
    setInput("");
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: question },
    ]);
    setIsLoading(true);

    try {
      const response = await askAi(question);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.answer,
        },
      ]);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "AI request failed."
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendQuestion(input);
  }

  async function handleIndexArtifacts() {
    setError(null);
    setIsIndexing(true);
    onContextStatusChange?.("syncing");

    try {
      const result = await ingestArtifacts();

      if (!result.ok) {
        onContextStatusChange?.("error");
        throw new Error("Project context sync failed.");
      }

      const hasIndexedCounts =
        result.artifactsFound !== undefined ||
        result.documentsIndexed !== undefined ||
        result.chunksIndexed !== undefined;
      const isEmpty =
        hasIndexedCounts &&
        (result.artifactsFound ?? 0) === 0 &&
        (result.documentsIndexed ?? 0) === 0 &&
        (result.chunksIndexed ?? 0) === 0;

      onContextStatusChange?.(isEmpty ? "empty" : "ready");
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: isEmpty
            ? "Project context sync completed, but no artifacts were available to index."
            : "Project context sync completed. I can now search any indexed artifacts.",
        },
      ]);
    } catch (requestError) {
      onContextStatusChange?.("error");
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Project context sync failed."
      );
    } finally {
      setIsIndexing(false);
    }
  }

  return (
    <section className={`ai-chat ai-chat-${variant}`} aria-label="Project AI chat">
      <div className="ai-chat-header">
        <div>
          <p className="eyebrow">Assistant</p>
          <h1>{title}</h1>
          <p className="ai-chat-subtitle">
            Grounded answers from synced project artifacts.
          </p>
        </div>
        <button
          className="sync-button"
          type="button"
          onClick={handleIndexArtifacts}
          disabled={isIndexing}
        >
          {isIndexing ? "Syncing" : "Sync AI context"}
        </button>
      </div>

      <div className="ai-command-grid">
        <div className="chat-thread">
          {messages.map((message) => (
            <div
              className={`chat-message chat-message-${message.role}`}
              key={message.id}
            >
              <p>{message.content}</p>
            </div>
          ))}
          {isLoading ? (
            <div className="chat-message chat-message-assistant">
              <p>Searching project context...</p>
            </div>
          ) : null}
        </div>
      </div>

      {variant === "home" && !hasStartedChat ? (
        <div className="prompt-row" aria-label="Suggested prompts">
          <span>Quick actions</span>
          <div className="prompt-chip-list">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendQuestion(prompt)}
                className="prompt-chip"
                disabled={isLoading}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {variant === "panel" ? (
        <div className="panel-hint">
          Ask about the artifact or relationship you are working on.
        </div>
      ) : null}

      <form className="chat-form" onSubmit={handleSubmit}>
        <div className="chat-input-row">
          <label htmlFor={`ai-chat-${variant}`}>Ask the project AI</label>
          <input
            id={`ai-chat-${variant}`}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about requirements, links, or project history"
          />
          <button type="submit" disabled={isLoading}>
            Ask
          </button>
        </div>
      </form>

      {error ? <p className="form-error">{error}</p> : null}
    </section>
  );
}
