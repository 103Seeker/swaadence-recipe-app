import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req) {
  try {
    const { ingredients } = await req.json();

    if (!ingredients || ingredients.length === 0) {
      return NextResponse.json({ error: "No ingredients provided" }, { status: 400 });
    }

    // 🧠 Ask OpenAI for recipes using Vercel AI SDK pattern
    const prompt = `
      You are a recipe assistant. Suggest 3 creative recipes using these ingredients: ${ingredients.join(", ")}.
      For each recipe, include title, estimated time, and short instructions.
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const aiText = completion.choices[0].message.content;
    return NextResponse.json({ message: aiText });
  } catch (error) {
    console.error("❌ AI Route Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
