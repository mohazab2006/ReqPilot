"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    localStorage.setItem("isLoggedIn", "true");
    localStorage.setItem("userEmail", email);

    router.push("/workspace");
  }

  return (
    <form className="login-card" onSubmit={handleSubmit}>
      <p className="eyebrow">ReqSpace</p>
      <h1>Welcome back</h1>
      <p>Sign in to open your project workspace and AI assistant.</p>

      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setEmail(event.target.value)
          }
          placeholder="you@example.com"
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setPassword(event.target.value)
          }
          placeholder="Enter password"
          required
        />
      </label>

      <button type="submit">Log in</button>
    </form>
  );
}
