"use client";

import { useState } from "react";

interface Meal {
  name: string;
  description: string;
  ingredients: string[];
  calories: number;
  protein: number;
  prepTime: string;
}

interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  totalCalories: number;
  totalProtein: number;
  targetCalories: number;
  targetProtein: number;
}

const MEAL_LABELS: { key: keyof Pick<MealPlan, "breakfast" | "lunch" | "dinner">; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Breakfast", emoji: "🌅" },
  { key: "lunch", label: "Lunch", emoji: "☀️" },
  { key: "dinner", label: "Dinner", emoji: "🌙" },
];

function MealCard({ meal, label, emoji }: { meal: Meal; label: string; emoji: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
          {emoji} {label}
        </span>
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-full">{meal.prepTime}</span>
      </div>

      <h3 className="text-lg font-bold text-gray-900">{meal.name}</h3>
      <p className="text-sm text-gray-600 leading-relaxed">{meal.description}</p>

      <div className="flex gap-4 pt-1">
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 uppercase tracking-wide">Calories</span>
          <span className="text-base font-semibold text-gray-800 tabular-nums">
            {meal.calories.toLocaleString("en-CA")} kcal
          </span>
        </div>
        <div className="w-px bg-gray-100" />
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 uppercase tracking-wide">Protein</span>
          <span className="text-base font-semibold text-gray-800 tabular-nums">{meal.protein} g</span>
        </div>
      </div>

      <div className="pt-2 border-t border-gray-50">
        <p className="text-xs font-medium text-gray-500 mb-1.5">Ingredients</p>
        <div className="flex flex-wrap gap-1.5">
          {meal.ingredients.map((ing) => (
            <span key={ing} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
              {ing}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function NutritionBar({ label, actual, target }: { label: string; actual: number; target: number }) {
  const pct = Math.min(Math.round((actual / target) * 100), 100);
  const overTarget = actual > target * 1.05;
  const underTarget = actual < target * 0.95;
  const statusColor = overTarget ? "bg-amber-400" : underTarget ? "bg-blue-400" : "bg-emerald-500";

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="tabular-nums text-gray-600">
          {actual.toLocaleString("en-CA")} / {target.toLocaleString("en-CA")}
          <span className="text-gray-400 ml-1">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${statusColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Home() {
  const [calories, setCalories] = useState<string>("2000");
  const [protein, setProtein] = useState<string>("150");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setPlan(null);

    try {
      const res = await fetch("/api/meal-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetCalories: Number(calories),
          targetProtein: Number(protein),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Something went wrong.");
      }

      const data: MealPlan = await res.json();
      setPlan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500 text-white text-2xl mb-4 shadow-lg">
            🥗
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Meal Planner</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Enter your daily nutrition targets and get a personalised meal plan in seconds.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8"
        >
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label htmlFor="calories" className="block text-sm font-medium text-gray-700 mb-1.5">
                Daily Calories
              </label>
              <div className="relative">
                <input
                  id="calories"
                  type="number"
                  min={500}
                  max={10000}
                  step={50}
                  required
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent tabular-nums"
                  placeholder="2000"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
                  kcal
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="protein" className="block text-sm font-medium text-gray-700 mb-1.5">
                Daily Protein
              </label>
              <div className="relative">
                <input
                  id="protein"
                  type="number"
                  min={10}
                  max={500}
                  step={5}
                  required
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent tabular-nums"
                  placeholder="150"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none">
                  g
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2.5">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 text-sm transition-colors shadow-sm"
          >
            {loading ? "Generating your plan…" : "Generate Meal Plan"}
          </button>
        </form>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse">
                <div className="h-3 w-20 bg-gray-100 rounded mb-3" />
                <div className="h-5 w-48 bg-gray-100 rounded mb-2" />
                <div className="h-3 w-full bg-gray-100 rounded mb-1" />
                <div className="h-3 w-3/4 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {plan && !loading && (
          <div className="flex flex-col gap-6">
            {/* Summary bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-gray-700 mb-1">Nutrition Summary</h2>
              <NutritionBar
                label="Calories"
                actual={plan.totalCalories}
                target={plan.targetCalories}
              />
              <NutritionBar
                label="Protein"
                actual={plan.totalProtein}
                target={plan.targetProtein}
              />
            </div>

            {/* Meal cards */}
            {MEAL_LABELS.map(({ key, label, emoji }) => (
              <MealCard key={key} meal={plan[key]} label={label} emoji={emoji} />
            ))}

            <button
              onClick={() => setPlan(null)}
              className="text-sm text-gray-400 hover:text-gray-600 text-center py-2 transition-colors"
            >
              Clear and start over
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
