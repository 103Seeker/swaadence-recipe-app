"use client";
import { useState } from "react";

export default function SuggestedRecipes() {
  const [ingredients, setIngredients] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAskAI = async () => {
    if (!ingredients.trim()) {
      setError("Please enter some ingredients first!");
      return;
    }

    setError("");
    setLoading(true);
    setRecipes([]);

    try {
      // ✅ FIX: Correct route name
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/recipes/suggest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: ingredients.split(",").map((i) => i.trim()),
        }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Failed to get recipes");

      setRecipes(data.results || []);
    } catch (err) {
      console.error("❌ Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-orange-100 flex flex-col items-center py-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-orange-700">AI Recipe Suggestions 🍳</h1>

      <div className="w-full max-w-xl bg-white shadow-lg rounded-2xl p-6">
        <textarea
          className="w-full border p-3 rounded-xl mb-3 focus:outline-none"
          rows={3}
          placeholder="Enter ingredients (e.g. tomato, garlic, pasta)"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
        />

        <button
          onClick={handleAskAI}
          disabled={loading}
          className="w-full bg-orange-500 text-white px-4 py-2 rounded-xl hover:bg-orange-600 transition"
        >
          {loading ? "Generating recipes..." : "Ask AI 🍽️"}
        </button>

        {error && <p className="text-red-500 mt-3">{error}</p>}

        {recipes.length > 0 && (
          <div className="mt-6 space-y-4">
            {recipes.map((r, idx) => (
              <div key={idx} className="bg-orange-50 border border-orange-200 p-4 rounded-xl shadow-sm">
                <h2 className="text-xl font-semibold text-orange-800 mb-1">{r.title}</h2>
                <p className="text-sm text-gray-700 mb-2">
                  <strong>Ingredients:</strong> {r.ingredients.join(", ")}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Time:</strong> {r.time}
                </p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  <strong>Instructions:</strong> {r.instructions}
                </p>
                <p className="text-xs text-gray-500 mt-2 italic">{r.matchScore}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
