"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Search, Clock, BookOpen, Heart } from "lucide-react"

type Recipe = {
  id: number
  name: string
  url: string
  image: string | null
  prepTime: string | null
  cookTime: string | null
  totalTime: string | null
  servings: number | null
}

type SavedRecipe = {
  id: number
  createdAt: string
  isFavorite: boolean
  recipe: Recipe
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([])
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("recent")
  const [showFavorites, setShowFavorites] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingFavorite, setSavingFavorite] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [favoriteError, setFavoriteError] = useState("")

  useEffect(() => {
    const fetchSavedRecipes = async () => {
      try {
        const response = await fetch("/api/recipes/saved")
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Unable to load saved recipes.")
        }

        setRecipes(data.recipes)
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        )
      } finally {
        setLoading(false)
      }
    }

    fetchSavedRecipes()
  }, [])

  const toggleFavorite = async (saved: SavedRecipe) => {
    if (savingFavorite !== null) return

    setSavingFavorite(saved.id)
    setFavoriteError("")

    try {
      const response = await fetch(`/api/recipes/${saved.recipe.id}/favorite`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isFavorite: !saved.isFavorite,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to update favorite.")
      }

      setRecipes((current) =>
        current.map((item) =>
          item.id === saved.id
            ? { ...item, isFavorite: data.isFavorite }
            : item,
        ),
      )
    } catch (error) {
      setFavoriteError(
        error instanceof Error
          ? error.message
          : "Unable to update favorite. Please try again.",
      )
    } finally {
      setSavingFavorite(null)
    }
  }

  const filteredRecipes = useMemo(() => {
    const filtered = recipes.filter((saved) => {
      const matchesSearch = saved.recipe.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFavorite = !showFavorites || saved.isFavorite

      return matchesSearch && matchesFavorite
    })

    return [...filtered].sort((a, b) => {
      if (sort === "alphabetical") {
        return a.recipe.name.localeCompare(b.recipe.name)
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [recipes, search, sort, showFavorites])

  const favoriteCount = recipes.filter((saved) => saved.isFavorite).length

  return (
    <main className='min-h-screen w-full bg-cream text-ink'>
      <div className='max-w-6xl mx-auto px-6 md:px-10 py-12'>
        <div className='mb-10'>
          <p className='text-[11px] font-bold uppercase tracking-[0.12em] text-terra-deep font-inter mb-3'>
            Your pantry
          </p>

          <h1 className='text-3xl md:text-4xl font-semibold'>Saved Recipes</h1>

          <p className='text-sm text-ink-soft mt-3'>
            All your favorite forages, gathered in one place.
          </p>
        </div>

        {loading ? (
          <p className='text-sm text-ink-soft'>Loading your recipes...</p>
        ) : error ? (
          <p className='text-sm text-red-700' role='alert'>
            {error}
          </p>
        ) : recipes.length === 0 ? (
          <div className='flex flex-col items-center text-center py-20'>
            <BookOpen size={36} className='text-terra mb-5' />

            <h2 className='text-xl font-semibold mb-2'>
              Your collection is waiting
            </h2>

            <p className='text-sm text-ink-soft max-w-sm mb-6'>
              Recipes you save will show up here, ready whenever you need them.
            </p>

            <Link
              href='/extract'
              className='rounded-lg px-5 py-3 bg-terra text-[#FBF3E9] text-sm font-semibold'
            >
              Find a recipe
            </Link>
          </div>
        ) : (
          <>
            <div className='flex flex-col sm:flex-row gap-4 justify-between mb-5'>
              <div className='relative w-full sm:max-w-sm'>
                <Search
                  size={17}
                  className='absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft'
                />

                <input
                  type='text'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Search your recipes...'
                  className='w-full pl-10 pr-4 py-3 rounded-lg border border-[#D9CDBB] bg-[#FBF6EB] text-sm outline-none focus:border-terra'
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className='rounded-lg border border-[#D9CDBB] bg-[#FBF6EB] px-4 py-3 text-sm outline-none'
              >
                <option value='recent'>Recently added</option>
                <option value='alphabetical'>Alphabetical</option>
              </select>
            </div>

            <div className='flex items-center gap-5 border-b border-[#E4D8C7] mb-6'>
              <button
                type='button'
                onClick={() => setShowFavorites(false)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  !showFavorites
                    ? "border-terra text-terra-deep"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                All recipes ({recipes.length})
              </button>

              <button
                type='button'
                onClick={() => setShowFavorites(true)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                  showFavorites
                    ? "border-terra text-terra-deep"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                <Heart size={14} />
                Favorites ({favoriteCount})
              </button>
            </div>

            {favoriteError && (
              <p className='text-sm text-red-700 mb-4' role='alert'>
                {favoriteError}
              </p>
            )}

            <p className='text-xs text-ink-soft mb-5'>
              {filteredRecipes.length}{" "}
              {filteredRecipes.length === 1 ? "recipe" : "recipes"}
            </p>

            {filteredRecipes.length === 0 ? (
              <div className='py-12 text-center'>
                <Heart size={28} className='text-terra mx-auto mb-4' />

                <p className='text-sm text-ink-soft'>
                  {showFavorites
                    ? "You haven't added any favorites yet. Tap the heart on a recipe to save it here."
                    : "No recipes match your search."}
                </p>
              </div>
            ) : (
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                {filteredRecipes.map((saved) => {
                  const recipe = saved.recipe

                  return (
                    <article
                      key={saved.id}
                      className='relative overflow-hidden rounded-xl bg-[#FBF6EB] border border-[#E4D8C7] hover:shadow-md transition-shadow'
                    >
                      <Link href={`/recipes/${recipe.id}`} className='block'>
                        <div className='aspect-[4/3] bg-[#ECDFC6]'>
                          {recipe.image ? (
                            <img
                              src={recipe.image}
                              alt={recipe.name}
                              className='w-full h-full object-cover'
                            />
                          ) : (
                            <div className='w-full h-full flex items-center justify-center text-terra'>
                              <BookOpen size={32} />
                            </div>
                          )}
                        </div>

                        <div className='p-5'>
                          <h2 className='font-semibold text-lg leading-snug pr-8'>
                            {recipe.name}
                          </h2>

                          <div className='flex flex-wrap gap-4 text-xs text-ink-soft mt-3'>
                            {recipe.totalTime && (
                              <span className='flex items-center gap-1.5'>
                                <Clock size={14} />
                                {recipe.totalTime}
                              </span>
                            )}

                            {recipe.servings && (
                              <span>Serves {recipe.servings}</span>
                            )}
                          </div>

                          <p className='text-[11px] text-ink-soft mt-4'>
                            Added{" "}
                            {new Date(saved.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>

                      <button
                        type='button'
                        onClick={() => toggleFavorite(saved)}
                        disabled={savingFavorite === saved.id}
                        aria-label={
                          saved.isFavorite
                            ? `Remove ${recipe.name} from favorites`
                            : `Add ${recipe.name} to favorites`
                        }
                        aria-pressed={saved.isFavorite}
                        title={
                          saved.isFavorite
                            ? "Remove from favorites"
                            : "Add to favorites"
                        }
                        className='absolute top-3 right-3 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-[#FBF6EB]/95 shadow-sm hover:scale-105 transition-transform disabled:opacity-50'
                      >
                        <Heart
                          size={19}
                          className={
                            saved.isFavorite
                              ? "fill-terra text-terra"
                              : "text-ink-soft"
                          }
                        />
                      </button>
                    </article>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
