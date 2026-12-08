"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, BookOpen, Clock, Search, Folder, X } from "lucide-react"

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
  collectionRecipeId: number
}

type Collection = {
  id: number
  name: string
}

export default function CollectionPage() {
  const params = useParams<{ id: string }>()
  const collectionId = params.id

  const [collection, setCollection] = useState<Collection | null>(null)
  const [recipes, setRecipes] = useState<SavedRecipe[]>([])
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("recent")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [removingRecipe, setRemovingRecipe] = useState<number | null>(null)
  const [removeError, setRemoveError] = useState("")

  useEffect(() => {
    const fetchCollection = async () => {
      try {
        const response = await fetch(`/api/collections/${collectionId}/recipes`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Unable to load collection.")
        }

        setCollection(data.collection)
        setRecipes(data.recipes ?? [])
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

    fetchCollection()
  }, [collectionId])

  const handleRemoveRecipe = async (savedRecipeId: number) => {
    if (removingRecipe !== null) return

    const confirmed = window.confirm("Remove this recipe from the collection?")

    if (!confirmed) return

    setRemovingRecipe(savedRecipeId)
    setRemoveError("")

    try {
      const response = await fetch(
        `/api/collections/${collectionId}/recipes/${savedRecipeId}`,
        { method: "DELETE" },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to remove recipe.")
      }

      setRecipes((current) =>
        current.filter((saved) => saved.id !== savedRecipeId),
      )
    } catch (error) {
      setRemoveError(
        error instanceof Error
          ? error.message
          : "Unable to remove recipe. Please try again.",
      )
    } finally {
      setRemovingRecipe(null)
    }
  }

  const filteredRecipes = useMemo(() => {
    const filtered = recipes.filter((saved) =>
      saved.recipe.name.toLowerCase().includes(search.toLowerCase()),
    )

    return [...filtered].sort((a, b) => {
      if (sort === "alphabetical") {
        return a.recipe.name.localeCompare(b.recipe.name)
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [recipes, search, sort])

  return (
    <main className='min-h-screen w-full bg-cream text-ink'>
      <div className='max-w-6xl mx-auto px-6 md:px-10 py-12'>
        <Link
          href='/recipes?tab=collections'
          className='inline-flex items-center gap-2 text-sm text-ink-soft hover:text-terra-deep transition-colors mb-8'
        >
          <ArrowLeft size={16} />
          Back to saved recipes
        </Link>

        {loading ? (
          <p className='text-sm text-ink-soft'>Loading collection...</p>
        ) : error ? (
          <div className='py-12 text-center'>
            <Folder size={32} className='text-terra mx-auto mb-4' />
            <p className='text-sm text-red-700' role='alert'>
              {error}
            </p>
          </div>
        ) : collection ? (
          <>
            <div className='mb-10'>
              <p className='text-[11px] font-bold uppercase tracking-[0.12em] text-terra-deep font-inter mb-3'>
                Your pantry / Collections
              </p>

              <div className='flex items-start justify-between gap-4'>
                <div>
                  <h1 className='text-3xl md:text-4xl font-semibold'>
                    {collection.name}
                  </h1>

                  <p className='text-sm text-ink-soft mt-3'>
                    {recipes.length}{" "}
                    {recipes.length === 1 ? "recipe" : "recipes"} in this
                    collection.
                  </p>
                </div>

                <div className='hidden sm:flex w-14 h-14 rounded-full bg-[#ECDFC6] items-center justify-center shrink-0'>
                  <Folder size={27} className='text-terra' />
                </div>
              </div>
            </div>

            {removeError && (
              <p className='text-sm text-red-700 mb-4' role='alert'>
                {removeError}
              </p>
            )}

            {recipes.length > 0 && (
              <div className='flex flex-col sm:flex-row gap-4 justify-between mb-6'>
                <div className='relative w-full sm:max-w-sm'>
                  <Search
                    size={17}
                    className='absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft'
                  />

                  <input
                    type='text'
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder='Search this collection...'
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
            )}

            {recipes.length === 0 ? (
              <div className='flex flex-col items-center text-center py-20 rounded-xl border border-dashed border-[#D9CDBB] bg-[#FBF6EB]'>
                <Folder size={36} className='text-terra mb-5' />

                <h2 className='text-xl font-semibold mb-2'>
                  This collection is empty
                </h2>

                <p className='text-sm text-ink-soft max-w-sm mb-6'>
                  Add recipes to this collection from your saved recipes.
                </p>

                <Link
                  href='/recipes'
                  className='rounded-lg px-5 py-3 bg-terra text-[#FBF3E9] text-sm font-semibold'
                >
                  Browse saved recipes
                </Link>
              </div>
            ) : filteredRecipes.length === 0 ? (
              <div className='py-12 text-center'>
                <Search size={28} className='text-terra mx-auto mb-4' />
                <p className='text-sm text-ink-soft'>
                  No recipes match your search.
                </p>
              </div>
            ) : (
              <>
                <p className='text-xs text-ink-soft mb-5'>
                  Showing {filteredRecipes.length}{" "}
                  {filteredRecipes.length === 1 ? "recipe" : "recipes"}
                </p>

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
                          </div>
                        </Link>

                        <button
                          type='button'
                          onClick={() => handleRemoveRecipe(saved.id)}
                          disabled={removingRecipe === saved.id}
                          aria-label={`Remove ${recipe.name} from collection`}
                          title='Remove from collection'
                          className='absolute top-3 right-3 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-[#FBF6EB]/95 shadow-sm hover:text-red-700 transition-colors disabled:opacity-50'
                        >
                          {removingRecipe === saved.id ? (
                            <span className='text-[10px]'>...</span>
                          ) : (
                            <X size={18} />
                          )}
                        </button>
                      </article>
                    )
                  })}
                </div>
              </>
            )}
          </>
        ) : null}
      </div>
    </main>
  )
}
