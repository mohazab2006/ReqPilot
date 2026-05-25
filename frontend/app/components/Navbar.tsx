"use client";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");

    router.push("/login");
  }

  return (
    <nav className="navbar">
      <h2>Hackathon App</h2>
      <button onClick={handleLogout}>Log out</button>
    </nav>
  );
}