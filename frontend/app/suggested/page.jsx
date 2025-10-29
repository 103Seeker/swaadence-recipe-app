"use client";
import { useState } from "react";
import { useChat } from "ai/react";

export default function SuggestedRecipes() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: "/api/ai",
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-orange-100 flex flex-col items-center py-10">
      <h1 className="text-3xl font-bold mb-4 text-orange-700">AI Recipe Suggestions 🍳</h1>

      <form onSubmit={handleSubmit} className="w-full max-w-md flex gap-2">
        <input
          className="flex-1 p-3 border rounded-xl"
          value={input}
          onChange={handleInputChange}
          placeholder="Enter your ingredients..."
        />
        <button className="bg-orange-500 text-white px-4 py-2 rounded-xl hover:bg-orange-600">
          Ask AI
        </button>
      </form>

      <div className="mt-6 w-full max-w-md space-y-3">
        {messages.map((m) => (
          <div key={m.id} className={`p-3 rounded-xl ${m.role === "user" ? "bg-orange-200" : "bg-white shadow"}`}>
            <strong>{m.role === "user" ? "You:" : "AI:"}</strong> {m.content}
          </div>
        ))}
      </div>
    </div>
  );
}
