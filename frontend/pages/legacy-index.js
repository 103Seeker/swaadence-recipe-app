// frontend/pages/legacy-index.js
import { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import IngredientForm from "../components/IngredientForm";
import SuggestedRecipes from "../components/ui/SuggestedRecipes";

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchRecipes = async (ingredients) => {
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      const res = await fetch("http://localhost:5000/recipes/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients }),
      });

      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setRecipes(data);
      } else {
        setError("No recipes returned.");
      }
    } catch (err) {
      console.error(err);
      setError("Error fetching recipes.");
    }

    setLoading(false);
  };

  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">AI Recipe Finder</span>
        </div>
      </nav>

      {/* Main Layout */}
      <div className="container mt-4">
        <div className="row">
          <IngredientForm onSubmit={fetchRecipes} loading={loading} error={error} />
          <SuggestedRecipes recipes={recipes} />
        </div>
      </div>
    </>
  );
}
