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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetCalories, targetProtein } = body;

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
    });
  } catch (err) {
    console.error("POST /api/meal-plan error:", err);
    return NextResponse.json({ error: "Failed to generate meal plan." }, { status: 500 });
  }
}
