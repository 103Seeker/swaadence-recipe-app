import { useState } from "react";
import { useRouter } from "next/router";
import Button from "../components/ui/Button";

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const addIngredient = () => {
    const trimmed = input.trim();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
      setInput("");
    }
  };

  const searchRecipes = async () => {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // 🔥 Fetch from backend
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/recipes/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch recipes");

      // ✅ Save results & ingredients
      localStorage.setItem("recipes", JSON.stringify(data.recipes || []));
      localStorage.setItem("ingredients", JSON.stringify(ingredients));

      // Navigate to /recipes page
      router.push("/recipes");
    } catch (err) {
      console.error("Recipe search error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-pale">
      <main className="w-full max-w-xl bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-3xl font-bold text-brand mb-6 text-center">
          Enter Your Ingredients
        </h1>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 rounded-xl border border-gray-200 p-3 bg-brand-pale focus:outline-none"
            placeholder="e.g. tomatoes, pasta"
          />
          <Button onClick={addIngredient} className="bg-brand text-white">
            Add
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {ingredients.map((ing, idx) => (
            <span
              key={idx}
              className="bg-brand-light text-sm px-3 py-1 rounded-full"
            >
              {ing}
            </span>
          ))}
        </div>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <Button
          onClick={searchRecipes}
          disabled={loading}
          className="w-full bg-brand text-white hover:brightness-95"
        >
          {loading ? "Searching..." : "Search Recipes"}
        </Button>
      </main>
    </div>
  );
}
