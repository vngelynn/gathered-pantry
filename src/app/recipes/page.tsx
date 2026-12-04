"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ChevronLeft, Clock3, Heart, Search, Users } from "lucide-react"

export type Recipe = {
  id: string
  title: string
  source: string // e.g. "joshuacooks.com"
  category: string // e.g. "Dinner"
  totalMinutes: number
  servings: string // e.g. "Serves 2"
  isFavorite: boolean
  addedAt: string // ISO date
  imageUrl?: string
}

type SortKey = "recent" | "title" | "time"

type RecipeCollectionProps = {
  title: string // "All Recipes" | "Favorites" | "Weeknight Dinners"
  recipes: Recipe[]
  eyebrow?: string
  description?: string
  backHref?: string
  emptyMessage?: string
  onToggleFavorite?: (id: string, next: boolean) => void
}

const TINTS = [
  "bg-terra-pale",
  "bg-sage-pale",
  "bg-cream-deep",
  "bg-sage-pale-deep",
] as const

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Recently added" },
  { value: "title", label: "Title (A–Z)" },
  { value: "time", label: "Quickest first" },
]

function formatMinutes(total: number): string {
  if (total < 60) return `${total} mins`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`
}

type RecipeCardProps = {
  recipe: Recipe
  tint: string
  onToggleFavorite: (id: string) => void
}

function RecipeCard({ recipe, tint, onToggleFavorite }: RecipeCardProps) {
  return (
    <article className='group relative overflow-hidden rounded-2xl bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)] transition-transform duration-300 hover:-translate-y-0.5'>
      <Link href={`/recipes/${recipe.id}`} className='block'>
        <div className={`relative h-36 ${tint}`}>
          {recipe.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={recipe.imageUrl}
              alt=''
              className='h-full w-full object-cover'
            />
          )}
        </div>
        <div className='px-5 pb-5 pt-4'>
          <p className='mb-1.5 font-inter text-[11px] font-bold uppercase tracking-[0.1em] text-terra-deep'>
            {recipe.category}
          </p>
          <h3 className='mb-1 font-fraunces text-[17px] font-semibold leading-snug text-ink'>
            {recipe.title}
          </h3>
          <p className='mb-3.5 font-inter text-[12px] text-ink-faint'>
            from {recipe.source}
          </p>
          <div className='flex items-center gap-4 font-inter text-[12px] text-ink-soft'>
            <span className='flex items-center gap-1.5'>
              <Clock3 size={13} />
              {formatMinutes(recipe.totalMinutes)}
            </span>
            <span className='flex items-center gap-1.5'>
              <Users size={13} />
              {recipe.servings}
            </span>
          </div>
        </div>
      </Link>

      {/* sits outside the Link so we don't nest interactive elements */}
      <button
        type='button'
        onClick={() => onToggleFavorite(recipe.id)}
        aria-pressed={recipe.isFavorite}
        aria-label={
          recipe.isFavorite ? "Remove from favorites" : "Add to favorites"
        }
        className='absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-line bg-card shadow-[0_3px_8px_rgba(59,46,34,0.1)] transition-transform hover:scale-105'
      >
        <Heart
          size={16}
          className='text-terra'
          fill={recipe.isFavorite ? "currentColor" : "none"}
        />
      </button>
    </article>
  )
}

export default function Recipes({
  title,
  recipes: initialRecipes,
  eyebrow = "Your Larder",
  description,
  backHref = "/dashboard",
  emptyMessage = "Nothing here yet. Clip a recipe and it'll show up in this collection.",
  onToggleFavorite,
}: RecipeCollectionProps) {
  const [recipes, setRecipes] = useState<Recipe[]>(initialRecipes)
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<string>("All")
  const [sort, setSort] = useState<SortKey>("recent")

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(recipes.map((r) => r.category))).sort(),
    ],
    [recipes],
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = recipes.filter((r) => {
      const matchesCategory = category === "All" || r.category === category
      const matchesQuery =
        q === "" ||
        r.title.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q)
      return matchesCategory && matchesQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title)
      if (sort === "time") return a.totalMinutes - b.totalMinutes
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
    })
  }, [recipes, query, category, sort])

  const handleToggleFavorite = (id: string) => {
    const target = recipes.find((r) => r.id === id)
    if (!target) return
    const next = !target.isFavorite
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFavorite: next } : r)),
    )
    onToggleFavorite?.(id, next)
  }

  const hasFilters = query.trim() !== "" || category !== "All"

  return (
    <div className='min-h-screen bg-cream font-lora text-ink'>
      {/* nav */}
      <div className='mx-auto flex max-w-6xl items-center justify-between px-10 py-7'>
        <div className='font-fraunces text-[22px] font-semibold'>Larder</div>
        <div className='flex items-center gap-7 font-inter'>
          <Link
            href='/clip'
            className='text-sm font-medium text-ink-soft hover:text-ink'
          >
            Clip
          </Link>
          <Link href='/recipes' className='text-sm font-semibold text-ink'>
            My Recipes
          </Link>
          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-sage-pale font-fraunces text-sm font-semibold text-sage-deep'>
            E
          </div>
        </div>
      </div>

      <div className='mx-auto max-w-6xl px-10 pb-24'>
        <Link
          href={backHref}
          className='mb-6 inline-flex items-center gap-1.5 font-inter text-sm font-medium text-ink-soft hover:text-ink'
        >
          <ChevronLeft size={15} />
          Back
        </Link>

        {/* header */}
        <header className='mb-9'>
          <p className='mb-1 -rotate-1 font-gaegu text-xl font-bold text-terra-deep'>
            {eyebrow}
          </p>
          <div className='flex flex-wrap items-baseline gap-x-4 gap-y-1'>
            <h1 className='font-fraunces text-[38px] font-medium italic leading-tight'>
              {title}
            </h1>
            <span className='font-inter text-sm text-ink-faint'>
              {recipes.length} {recipes.length === 1 ? "recipe" : "recipes"}
            </span>
          </div>
          {description && (
            <p className='mt-2 max-w-xl text-[15px] leading-relaxed text-ink-soft'>
              {description}
            </p>
          )}
        </header>

        {/* toolbar */}
        <div className='mb-6 flex flex-wrap items-center gap-3'>
          <div className='flex min-w-[240px] flex-1 items-center gap-3 rounded-full border-[1.5px] border-line bg-card px-5 shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)] focus-within:border-sage-deep'>
            <Search size={16} className='text-ink-faint' />
            <input
              type='text'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              className='flex-1 bg-transparent py-3 font-inter text-[14.5px] text-ink outline-none placeholder:text-ink-faint'
            />
          </div>

          <label className='flex items-center gap-2 font-inter text-[13px] text-ink-soft'>
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className='cursor-pointer rounded-[9px] border-[1.5px] border-line-strong bg-card px-3 py-2 text-[13px] font-medium text-ink outline-none focus:border-sage-deep'
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* category chips */}
        {categories.length > 2 && (
          <div className='mb-9 flex flex-wrap gap-2.5'>
            {categories.map((c) => {
              const active = c === category
              return (
                <button
                  key={c}
                  type='button'
                  onClick={() => setCategory(c)}
                  aria-pressed={active}
                  className={`rounded-full px-4 py-2 font-inter text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-sage-deep text-cream"
                      : "bg-sage-pale text-sage-deep hover:bg-sage-pale-deep"
                  }`}
                >
                  {c}
                </button>
              )
            })}
          </div>
        )}

        {/* grid / empty states */}
        {visible.length > 0 ? (
          <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
            {visible.map((recipe, i) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                tint={TINTS[i % TINTS.length]}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : (
          <div className='rounded-2xl border-[1.5px] border-dashed border-line-strong bg-card px-8 py-14 text-center'>
            <h2 className='mb-2 font-fraunces text-[22px] font-medium italic'>
              {hasFilters ? "Nothing matches that." : "This shelf is empty."}
            </h2>
            <p className='mx-auto mb-6 max-w-sm font-inter text-[14.5px] leading-relaxed text-ink-soft'>
              {hasFilters
                ? "Try a different search or clear your filters."
                : emptyMessage}
            </p>
            {hasFilters ? (
              <button
                type='button'
                onClick={() => {
                  setQuery("")
                  setCategory("All")
                }}
                className='rounded-[9px] border-[1.5px] border-line-strong px-5 py-2.5 font-inter text-[13.5px] font-semibold text-ink transition-all duration-300 hover:-translate-y-px hover:border-terra hover:bg-terra-pale hover:text-terra-deep'
              >
                Clear filters
              </button>
            ) : (
              <Link
                href='/clip'
                className='inline-block rounded-[9px] bg-terra px-5 py-2.5 font-inter text-[13.5px] font-semibold text-light transition-colors hover:bg-terra-deep'
              >
                Clip a recipe
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
