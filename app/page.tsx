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
  includeInEveryMeal?: string;
}

const MEAL_LABELS: { key: keyof Pick<MealPlan, "breakfast" | "lunch" | "dinner">; label: string; emoji: string }[] = [
  { key: "breakfast", label: "Breakfast", emoji: "🌅" },
  { key: "lunch", label: "Lunch", emoji: "☀️" },
  { key: "dinner", label: "Dinner", emoji: "🌙" },
];

function MealCard({ meal, label, emoji }: { meal: Meal; label: string; emoji: string }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-7 shadow-[0_12px_40px_-12px_rgba(15,118,110,0.12)] transition-shadow hover:shadow-[0_16px_48px_-12px_rgba(15,118,110,0.18)]">
      <div className="absolute inset-y-0 left-0 w-1 rounded-l-3xl bg-gradient-to-b from-emerald-400 to-teal-600" aria-hidden />
      <div className="relative flex flex-col gap-4 pl-1 sm:pl-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[0.8125rem] font-semibold uppercase tracking-wider text-emerald-800">
            <span className="mr-1.5" aria-hidden>
              {emoji}
            </span>
            {label}
          </span>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-600">
            {meal.prepTime}
          </span>
        </div>

        <h3 className="text-xl font-semibold leading-snug tracking-tight text-stone-900 sm:text-[1.375rem]">
          {meal.name}
        </h3>
        <p className="text-base leading-[1.65] text-stone-600">{meal.description}</p>

        <div className="flex flex-wrap gap-6 rounded-2xl bg-stone-50/90 px-4 py-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">Calories</span>
            <span className="text-lg font-semibold tabular-nums text-stone-900">
              {meal.calories.toLocaleString("en-CA")}{" "}
              <span className="text-sm font-medium text-stone-500">kcal</span>
            </span>
          </div>
          <div className="hidden h-10 w-px self-center bg-stone-200 sm:block" aria-hidden />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">Protein</span>
            <span className="text-lg font-semibold tabular-nums text-stone-900">
              {meal.protein}{" "}
              <span className="text-sm font-medium text-stone-500">g</span>
            </span>
          </div>
        </div>

        <div className="border-t border-stone-100 pt-4">
          <p className="mb-2 text-sm font-semibold text-stone-700">Ingredients</p>
          <div className="flex flex-wrap gap-2">
            {meal.ingredients.map((ing) => (
              <span
                key={ing}
                className="rounded-full border border-emerald-100 bg-emerald-50/90 px-3 py-1 text-sm text-emerald-900"
              >
                {ing}
              </span>
            ))}
          </div>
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-base">
        <span className="font-semibold text-stone-800">{label}</span>
        <span className="tabular-nums text-stone-600">
          {actual.toLocaleString("en-CA")} / {target.toLocaleString("en-CA")}
          <span className="ml-1.5 text-sm text-stone-400">({pct}%)</span>
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-stone-200/80">
        <div className={`h-full rounded-full transition-all ${statusColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Home() {
  const [calories, setCalories] = useState<string>("2000");
  const [protein, setProtein] = useState<string>("150");
  const [includeInEveryMeal, setIncludeInEveryMeal] = useState<string>("");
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
          ...(includeInEveryMeal.trim() !== ""
            ? { includeInEveryMeal: includeInEveryMeal.trim() }
            : {}),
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
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-emerald-100/50 via-stone-50 to-teal-100/40">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.15),transparent)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-2xl px-4 py-14 sm:py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-3xl text-white shadow-lg shadow-emerald-900/20">
            🥗
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl sm:tracking-tight">
            Meal Planner
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-stone-600">
            Set your daily calories and protein. We will suggest balanced breakfast, lunch, and dinner ideas you can
            actually cook.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleGenerate}
          className="mb-10 rounded-3xl border border-stone-200/90 bg-white/90 p-7 shadow-[0_20px_50px_-20px_rgba(15,118,110,0.15)] backdrop-blur-sm sm:p-8"
        >
          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="calories" className="mb-2 block text-sm font-semibold text-stone-800">
                Daily calories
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
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50/50 px-4 py-3.5 pr-14 text-base tabular-nums text-stone-900 shadow-inner shadow-stone-200/30 transition-colors placeholder:text-stone-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  placeholder="2000"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-500">
                  kcal
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="protein" className="mb-2 block text-sm font-semibold text-stone-800">
                Daily protein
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
                  className="w-full rounded-2xl border border-stone-200 bg-stone-50/50 px-4 py-3.5 pr-10 text-base tabular-nums text-stone-900 shadow-inner shadow-stone-200/30 transition-colors placeholder:text-stone-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
                  placeholder="150"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-500">
                  g
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="includeInEveryMeal" className="mb-2 block text-sm font-semibold text-stone-800">
              Include in every meal{" "}
              <span className="font-normal text-stone-500">(optional)</span>
            </label>
            <input
              id="includeInEveryMeal"
              type="text"
              maxLength={120}
              value={includeInEveryMeal}
              onChange={(e) => setIncludeInEveryMeal(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 bg-stone-50/50 px-4 py-3.5 text-base text-stone-900 shadow-inner shadow-stone-200/30 transition-colors placeholder:text-stone-400 focus:border-emerald-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-400/20"
              placeholder="e.g. eggs, Greek yogurt, salmon"
              autoComplete="off"
            />
            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              If you add something here, we will weave it into breakfast, lunch, and dinner.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-base text-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-4 text-base font-semibold text-white shadow-md shadow-emerald-900/20 transition hover:from-emerald-500 hover:to-teal-500 hover:shadow-lg disabled:cursor-not-allowed disabled:from-stone-300 disabled:to-stone-400 disabled:shadow-none"
          >
            {loading ? "Generating your plan…" : "Generate meal plan"}
          </button>
        </form>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex flex-col gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded-3xl border border-stone-200/80 bg-white/80 p-7 shadow-sm"
              >
                <div className="mb-4 h-3 w-24 rounded-full bg-stone-200" />
                <div className="mb-3 h-6 w-2/3 rounded-lg bg-stone-200" />
                <div className="mb-2 h-4 w-full rounded-lg bg-stone-100" />
                <div className="h-4 w-4/5 rounded-lg bg-stone-100" />
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {plan && !loading && (
          <div className="flex flex-col gap-7">
            {/* Summary bar */}
            <div className="flex flex-col gap-4 rounded-3xl border border-stone-200/80 bg-white/90 p-6 shadow-[0_12px_40px_-12px_rgba(15,118,110,0.1)] backdrop-blur-sm">
              <h2 className="text-lg font-semibold text-stone-900">Nutrition summary</h2>
              {plan.includeInEveryMeal ? (
                <p className="rounded-2xl border border-emerald-100 bg-emerald-50/90 px-4 py-3 text-base text-emerald-950">
                  Every meal includes:{" "}
                  <span className="font-semibold text-emerald-900">{plan.includeInEveryMeal}</span>
                </p>
              ) : null}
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
              type="button"
              onClick={() => setPlan(null)}
              className="py-3 text-center text-base font-medium text-stone-500 underline decoration-stone-300 underline-offset-4 transition hover:text-stone-800 hover:decoration-stone-500"
            >
              Clear and start over
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
