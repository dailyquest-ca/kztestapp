import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const MealSchema = z.object({
  name: z.string().describe("Short, appealing meal name"),
  description: z
    .string()
    .describe("One or two sentence description highlighting taste and health benefits"),
  ingredients: z.array(z.string()).describe("List of main ingredients"),
  calories: z.number().int().describe("Estimated calories for this meal"),
  protein: z.number().describe("Estimated protein in grams for this meal"),
  prepTime: z.string().describe("Estimated prep + cook time, e.g. '15 min'"),
});

const MealPlanSchema = z.object({
  breakfast: MealSchema,
  lunch: MealSchema,
  dinner: MealSchema,
});

const INCLUDE_MAX_LEN = 120;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetCalories, targetProtein, includeInEveryMeal } = body;

    if (
      typeof targetCalories !== "number" ||
      typeof targetProtein !== "number" ||
      targetCalories < 500 ||
      targetCalories > 10000 ||
      targetProtein < 10 ||
      targetProtein > 500
    ) {
      return NextResponse.json(
        { error: "Invalid targets. Calories must be 500–10000, protein 10–500 g." },
        { status: 400 }
      );
    }

    let includeFood: string | undefined;
    if (includeInEveryMeal != null && includeInEveryMeal !== "") {
      if (typeof includeInEveryMeal !== "string") {
        return NextResponse.json(
          { error: "includeInEveryMeal must be a string when provided." },
          { status: 400 }
        );
      }
      const trimmed = includeInEveryMeal.trim();
      if (trimmed.length === 0) {
        // treat as omitted
      } else if (trimmed.length > INCLUDE_MAX_LEN) {
        return NextResponse.json(
          { error: `Food to include must be at most ${INCLUDE_MAX_LEN} characters.` },
          { status: 400 }
        );
      } else {
        includeFood = trimmed;
      }
    }

    const calorieBreakdown = {
      breakfast: Math.round(targetCalories * 0.3),
      lunch: Math.round(targetCalories * 0.35),
      dinner: Math.round(targetCalories * 0.35),
    };

    const proteinBreakdown = {
      breakfast: Math.round(targetProtein * 0.25),
      lunch: Math.round(targetProtein * 0.35),
      dinner: Math.round(targetProtein * 0.4),
    };

    const includeBlock = includeFood
      ? `
Mandatory ingredient (every meal):
- The user wants "${includeFood}" included in breakfast, lunch, and dinner as a meaningful part of each dish (not a token garnish).
- Each meal's ingredients list must explicitly include this food (or a clear form of it, e.g. "chicken breast" if they wrote "chicken").
`
      : "";

    const { object } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: MealPlanSchema,
      prompt: `Generate a healthy, easy-to-make, tasty daily meal plan for someone with the following targets:
- Total daily calories: ${targetCalories} kcal
- Total daily protein: ${targetProtein} g

Distribute as follows:
- Breakfast: ~${calorieBreakdown.breakfast} kcal, ~${proteinBreakdown.breakfast} g protein
- Lunch: ~${calorieBreakdown.lunch} kcal, ~${proteinBreakdown.lunch} g protein
- Dinner: ~${calorieBreakdown.dinner} kcal, ~${proteinBreakdown.dinner} g protein
${includeBlock}
Requirements:
- Each meal should be easy to prepare (ideally under 30 minutes)
- Use whole, real ingredients — minimize processed foods
- Meals should be balanced, varied, and genuinely tasty
- Respect the per-meal calorie and protein targets closely
- Include a variety of food groups across the day`,
    });

    const totalCalories =
      object.breakfast.calories + object.lunch.calories + object.dinner.calories;
    const totalProtein =
      object.breakfast.protein + object.lunch.protein + object.dinner.protein;

    return NextResponse.json({
      ...object,
      totalCalories,
      totalProtein,
      targetCalories,
      targetProtein,
      ...(includeFood != null ? { includeInEveryMeal: includeFood } : {}),
    });
  } catch (err) {
    console.error("POST /api/meal-plan error:", err);
    return NextResponse.json({ error: "Failed to generate meal plan." }, { status: 500 });
  }
}
