"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
// Corrected relative path assumption: from src/app/login/page.tsx to src/lib/auth/LoginUser
import LoginUser, { LoginResult } from "../../../lib/auth/LoginUser";

export default function Page() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      setMessage("All fields are required!");
      return;
    }

    const result: LoginResult = await LoginUser(email, password);

    if ("error" in result) {
      // Show user-friendly error message
      setMessage(result.error);
    } else {
      setMessage("Login Successful!");
      // Redirect to home page after a brief delay
      setTimeout(() => router.push("/"), 800);
    }
  };

  return (
    <div className="h-screen flex justify-center items-center w-full bg-hover">
      <div className="bg-background flex items-center flex-col px-6 lg:px-12 py-6 rounded-md max-w-[400px] w-[90%]">
        
        <Image
          width={800}
          height={800}
          src="/images/logo.png"
          alt="logo"
          className="w-11 h-11"
        />

        <h2 className="text-3xl font-bold text-white my-2 mb-8">Log in to Spotify</h2>

        <form onSubmit={handleLogin} className="w-full">
          {message && (
            <p className={`font-semibold text-center mb-4 py-2 rounded-md ${
              message.includes("Successful") ? 'bg-primary text-white' : 'bg-red-500/20 text-red-400'
            }`}>
              {message}
            </p>
          )}

          <input
            type="email"
            placeholder="Your Email"
            // Ensure text is white for high contrast on dark background
            className="border border-neutral-600 p-3 w-full rounded-md mb-6 text-white placeholder:text-secondary-text bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Your Password"
            // Ensure text is white for high contrast on dark background
            className="border border-neutral-600 p-3 w-full rounded-md mb-6 text-white placeholder:text-secondary-text bg-gray-900 focus:outline-none focus:ring-2 focus:ring-primary transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="bg-primary py-3 rounded-full w-full font-bold hover:bg-primary/90 transition-all duration-200"
          >
            Continue
          </button>

          <div className="text-secondary-text text-center my-6">
            <span>Don&apos;t have an account?</span>
            <Link href="/signup" className="ml-2 text-white underline hover:text-primary transition">
              Sign up now
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}