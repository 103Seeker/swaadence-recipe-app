require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Import routes
const userRoutes = require("./routes/users");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect("mongodb://127.0.0.1:27017/recipesDB", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Require Recipe model
const Recipe = require("./models/Recipe");

/* ==========================
   ROUTES
========================== */

// Default route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// User routes (Firebase auth + Mongo user profile)
app.use(userRoutes);

/* ---- CREATE RECIPES ---- */
app.post("/recipes", async (req, res) => {
  try {
    const { title, ingredients, instructions, time } = req.body;
    if (!title || !ingredients || !instructions || !time) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const recipe = new Recipe({ title, ingredients, instructions, time });
    await recipe.save();
    res.status(201).json(recipe);
  } catch (error) {
    console.error("❌ Create recipe error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---- GET ALL ---- */
app.get("/recipes", async (req, res) => {
  try {
    const recipes = await Recipe.find();
    res.json(recipes);
  } catch (error) {
    console.error("❌ Get recipes error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ---- DETAILED SUGGESTIONS ---- */
app.post("/recipes/suggest", async (req, res) => {
  try {
    const { ingredients } = req.body;
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Ingredients must be a non-empty array" });
    }

    // Normalize
    const normalizedIngredients = ingredients.map((i) => i.toLowerCase().trim());

    // Find recipes that match any ingredient
    const regexQueries = normalizedIngredients.map((ing) => ({
      ingredients: { $regex: ing, $options: "i" },
    }));

    const matchedRecipes = await Recipe.find({ $or: regexQueries });

    if (matchedRecipes.length === 0) {
      return res.status(404).json({
        message: "No matching recipes found.",
        results: [],
      });
    }

    // Scoring logic
    const scoredRecipes = matchedRecipes
      .map((recipe) => {
        const matchCount = normalizedIngredients.filter((ing) =>
          recipe.ingredients.some((rIng) => rIng.toLowerCase().includes(ing))
        ).length;
        return { recipe, matchCount };
      })
      .sort((a, b) => b.matchCount - a.matchCount);

    const results = scoredRecipes.map((item) => ({
      title: item.recipe.title,
      time: item.recipe.time,
      ingredients: item.recipe.ingredients,
      instructions: item.recipe.instructions,
      matchScore: `${item.matchCount} ingredient${item.matchCount > 1 ? "s" : ""} matched`,
    }));

    res.json({
      message: "Recipes suggested successfully!",
      totalMatches: results.length,
      results,
    });
  } catch (error) {
    console.error("❌ Suggestion error:", error);
    res.status(500).json({ error: error.message });
  }
});

/* ==========================
   START SERVER
========================== */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
