"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Search,
  Clock,
  BookOpen,
  Heart,
  FolderPlus,
  Folder,
  Check,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react"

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

type Collection = {
  id: number
  name: string
}

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<SavedRecipe[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("recent")
  const [loading, setLoading] = useState(true)
  const [savingFavorite, setSavingFavorite] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [favoriteError, setFavoriteError] = useState("")
  const [deletingCollection, setDeletingCollection] = useState<number | null>(
    null,
  )
  const [deletingRecipe, setDeletingRecipe] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState("")

  const [activeTab, setActiveTab] = useState<
    "all" | "favorites" | "collections"
  >("all")
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab")

    if (tab === "collections" || tab === "favorites" || tab === "all") {
      setActiveTab(tab)
    }
  }, [])

  const [showCreateCollection, setShowCreateCollection] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState("")
  const [creatingCollection, setCreatingCollection] = useState(false)

  const [openCollectionFor, setOpenCollectionFor] = useState<number | null>(
    null,
  )
  const [addingToCollection, setAddingToCollection] = useState<string | null>(
    null,
  )
  const [collectionStatus, setCollectionStatus] = useState<
    Record<string, "added" | "existing">
  >({})
  const [collectionError, setCollectionError] = useState("")

  const [showNewCollectionForm, setShowNewCollectionForm] = useState(false)
  const [collectionName, setCollectionName] = useState("")
  const [creatingCollectionPage, setCreatingCollectionPage] = useState(false)

  const deleteSavedRecipe = async (saved: SavedRecipe) => {
    const confirmed = window.confirm(
      `Remove "${saved.recipe.name}" from your saved recipes? It will also be removed from any collections.`,
    )

    if (!confirmed) return

    setDeletingRecipe(saved.id)
    setDeleteError("")

    try {
      const response = await fetch(`/api/recipes/saved/${saved.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete saved recipe.")
      }

      setRecipes((current) => current.filter((item) => item.id !== saved.id))

      setOpenCollectionFor((current) => (current === saved.id ? null : current))
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to delete saved recipe. Please try again.",
      )
    } finally {
      setDeletingRecipe(null)
    }
  }
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [recipesResponse, collectionsResponse] = await Promise.all([
          fetch("/api/recipes/saved"),
          fetch("/api/collections"),
        ])

        const recipesData = await recipesResponse.json()
        const collectionsData = await collectionsResponse.json()

        if (!recipesResponse.ok) {
          throw new Error(recipesData.error || "Unable to load saved recipes.")
        }

        if (!collectionsResponse.ok) {
          throw new Error(
            collectionsData.error || "Unable to load collections.",
          )
        }

        setRecipes(recipesData.recipes ?? [])
        setCollections(collectionsData.collections ?? [])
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

    fetchData()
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

  const addToCollection = async (
    savedRecipeId: number,
    collectionId: number,
  ) => {
    const key = `${savedRecipeId}-${collectionId}`

    setAddingToCollection(key)
    setCollectionError("")

    try {
      const response = await fetch(`/api/collections/${collectionId}/recipes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ savedRecipeId }),
      })

      const data = await response.json()

      if (response.status === 409) {
        setCollectionStatus((current) => ({
          ...current,
          [key]: "existing",
        }))
        return
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to add recipe to collection.")
      }

      setCollectionStatus((current) => ({
        ...current,
        [key]: "added",
      }))
    } catch (error) {
      setCollectionError(
        error instanceof Error
          ? error.message
          : "Unable to add recipe to collection.",
      )
    } finally {
      setAddingToCollection(null)
    }
  }

  const createCollectionFromRecipe = async (savedRecipeId: number) => {
    const name = newCollectionName.trim()

    if (!name) {
      setCollectionError("Please enter a collection name.")
      return
    }

    setCreatingCollection(true)
    setCollectionError("")

    try {
      const response = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to create collection.")
      }

      const newCollection = data.collection

      setCollections((current) => [...current, newCollection])

      await addToCollection(savedRecipeId, newCollection.id)

      setNewCollectionName("")
      setShowCreateCollection(false)
    } catch (error) {
      setCollectionError(
        error instanceof Error ? error.message : "Unable to create collection.",
      )
    } finally {
      setCreatingCollection(false)
    }
  }

  const handleCreateCollection = async () => {
    const name = collectionName.trim()

    if (!name) return

    setCreatingCollectionPage(true)
    setCollectionError("")

    try {
      const response = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to create collection.")
      }

      setCollections((current) => [...current, data.collection])
      setCollectionName("")
      setShowNewCollectionForm(false)
    } catch (error) {
      setCollectionError(
        error instanceof Error ? error.message : "Unable to create collection.",
      )
    } finally {
      setCreatingCollectionPage(false)
    }
  }

  const handleDeleteCollection = async (collection: Collection) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${collection.name}"? Recipes saved in your pantry will not be deleted.`,
    )

    if (!confirmed) return

    setDeletingCollection(collection.id)
    setCollectionError("")

    try {
      const response = await fetch(`/api/collections/${collection.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete collection.")
      }

      setCollections((current) =>
        current.filter((item) => item.id !== collection.id),
      )
    } catch (error) {
      setCollectionError(
        error instanceof Error
          ? error.message
          : "Unable to delete collection. Please try again.",
      )
    } finally {
      setDeletingCollection(null)
    }
  }

  const filteredRecipes = useMemo(() => {
    const filtered = recipes.filter((saved) => {
      const matchesSearch = saved.recipe.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFavorite = activeTab !== "favorites" || saved.isFavorite

      return matchesSearch && matchesFavorite
    })

    return [...filtered].sort((a, b) => {
      if (sort === "alphabetical") {
        return a.recipe.name.localeCompare(b.recipe.name)
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [recipes, search, sort, activeTab])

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
        ) : recipes.length === 0 && collections.length === 0 ? (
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
            {activeTab !== "collections" && (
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
            )}

            <div className='flex items-center gap-6 border-b border-[#E4D8C7] mb-6 overflow-x-auto'>
              {[
                { id: "all", label: `All recipes (${recipes.length})` },
                { id: "favorites", label: `Favorites (${favoriteCount})` },
                {
                  id: "collections",
                  label: `Collections (${collections.length})`,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type='button'
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`pb-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? "border-terra text-terra-deep"
                      : "border-transparent text-ink-soft hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {favoriteError && (
              <p className='text-sm text-red-700 mb-4' role='alert'>
                {favoriteError}
              </p>
            )}

            {collectionError && (
              <p className='text-sm text-red-700 mb-4' role='alert'>
                {collectionError}
              </p>
            )}

            {activeTab === "collections" ? (
              <>
                <div className='flex items-center justify-between mb-5'>
                  <div>
                    <h2 className='text-lg font-semibold'>Your collections</h2>
                    <p className='text-xs text-ink-soft mt-1'>
                      Organize your saved recipes your way.
                    </p>
                  </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                  {collections.map((collection) => (
                    <div
                      key={collection.id}
                      className='group relative rounded-xl overflow-hidden bg-[#FBF6EB] border border-[#E4D8C7] hover:shadow-md transition-all'
                    >
                      <Link
                        href={`/recipes/collections/${collection.id}`}
                        className='block'
                      >
                        <div className='aspect-[4/3] bg-[#ECDFC6] flex items-center justify-center'>
                          <div className='w-16 h-16 rounded-full bg-[#FBF6EB]/70 flex items-center justify-center'>
                            <Folder size={32} className='text-terra' />
                          </div>
                        </div>

                        <div className='p-5'>
                          <h3 className='font-semibold text-lg group-hover:text-terra-deep transition-colors'>
                            {collection.name}
                          </h3>
                          <p className='text-xs text-ink-soft mt-2'>
                            View collection
                          </p>
                        </div>
                      </Link>

                      <button
                        type='button'
                        onClick={() => handleDeleteCollection(collection)}
                        disabled={deletingCollection === collection.id}
                        className='absolute top-3 right-3 z-10 p-2 rounded-full bg-[#FBF6EB] text-ink-soft hover:text-red-600 hover:bg-white transition-colors disabled:opacity-50'
                        aria-label={`Delete ${collection.name}`}
                        title='Delete collection'
                      >
                        {deletingCollection === collection.id ? (
                          <span className='text-xs'>...</span>
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  ))}

                  <div className='rounded-xl border border-dashed border-[#C99A4E] bg-[#FBF6EB] p-5 flex flex-col justify-center min-h-[220px]'>
                    {!showNewCollectionForm ? (
                      <button
                        type='button'
                        onClick={() => {
                          setShowNewCollectionForm(true)
                          setCollectionError("")
                        }}
                        className='flex flex-col items-center gap-3 text-terra-deep hover:text-terra transition-colors'
                      >
                        <div className='w-12 h-12 rounded-full bg-[#F3E9D9] flex items-center justify-center'>
                          <Plus size={24} />
                        </div>
                        <span className='text-sm font-semibold'>
                          Create new collection
                        </span>
                      </button>
                    ) : (
                      <div className='space-y-3'>
                        <h3 className='font-semibold text-sm'>
                          New collection
                        </h3>

                        <input
                          type='text'
                          value={collectionName}
                          onChange={(e) => setCollectionName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCreateCollection()
                          }}
                          maxLength={50}
                          placeholder='e.g. Weeknight dinners'
                          className='w-full rounded-lg border border-[#D9CDBB] bg-[#FBF6EB] px-3 py-2 text-sm outline-none focus:border-terra'
                        />

                        <div className='flex gap-2'>
                          <button
                            type='button'
                            onClick={handleCreateCollection}
                            disabled={
                              creatingCollectionPage || !collectionName.trim()
                            }
                            className='rounded-lg bg-terra px-4 py-2 text-xs font-semibold text-[#FBF3E9] disabled:opacity-50'
                          >
                            {creatingCollectionPage ? "Creating..." : "Create"}
                          </button>

                          <button
                            type='button'
                            onClick={() => {
                              setShowNewCollectionForm(false)
                              setCollectionName("")
                            }}
                            className='rounded-lg px-3 py-2 text-xs text-ink-soft hover:bg-[#F3E9D9]'
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className='text-xs text-ink-soft mb-5'>
                  {filteredRecipes.length}{" "}
                  {filteredRecipes.length === 1 ? "recipe" : "recipes"}
                </p>

                {filteredRecipes.length === 0 ? (
                  <div className='py-12 text-center'>
                    <Heart size={28} className='text-terra mx-auto mb-4' />

                    <p className='text-sm text-ink-soft'>
                      {activeTab === "favorites"
                        ? "You haven't added any favorites yet. Tap the heart on a recipe to save it here."
                        : search
                          ? "No recipes match your search."
                          : "You haven't saved any recipes yet."}
                    </p>
                  </div>
                ) : (
                  <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
                    {filteredRecipes.map((saved) => {
                      const recipe = saved.recipe
                      const isCollectionOpen = openCollectionFor === saved.id

                      return (
                        <article
                          key={saved.id}
                          className='relative overflow-hidden rounded-xl bg-[#FBF6EB] border border-[#E4D8C7] hover:shadow-md transition-shadow'
                        >
                          <Link
                            href={`/recipes/${recipe.id}`}
                            className='block'
                          >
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

                          <div className='px-5 pb-5 relative'>
                            <button
                              type='button'
                              onClick={() => {
                                setOpenCollectionFor(
                                  openCollectionFor === saved.id
                                    ? null
                                    : saved.id,
                                )
                                setShowCreateCollection(false)
                                setNewCollectionName("")
                                setCollectionError("")
                              }}
                              aria-expanded={isCollectionOpen}
                              className='w-full flex items-center justify-center gap-2 rounded-lg border border-[#D9CDBB] bg-[#F3E9D9] hover:bg-[#ECDFC6] px-3 py-2.5 text-xs font-semibold text-ink-soft transition-colors'
                            >
                              <FolderPlus size={15} />
                              Add to collection
                              <ChevronDown
                                size={14}
                                className={`transition-transform ${
                                  isCollectionOpen ? "rotate-180" : ""
                                }`}
                              />
                            </button>

                            {isCollectionOpen && (
                              <div className='mt-2 rounded-lg border border-[#E4D8C7] bg-[#FBF6EB] p-3 space-y-2'>
                                {collections.length > 0 ? (
                                  <>
                                    <p className='text-[11px] text-ink-soft mb-2'>
                                      Choose a collection
                                    </p>

                                    {collections.map((collection) => {
                                      const key = `${saved.id}-${collection.id}`
                                      const status = collectionStatus[key]
                                      const isAdding =
                                        addingToCollection === key

                                      return (
                                        <div
                                          key={collection.id}
                                          className='flex items-center justify-between gap-2 rounded-md px-2 py-2 hover:bg-[#F3E9D9]'
                                        >
                                          <Link
                                            href={`/recipes/collections/${collection.id}`}
                                            className='flex-1 min-w-0 text-xs font-medium text-ink hover:text-terra-deep transition-colors truncate'
                                          >
                                            {collection.name}
                                          </Link>

                                          <button
                                            type='button'
                                            disabled={isAdding || !!status}
                                            onClick={() =>
                                              addToCollection(
                                                saved.id,
                                                collection.id,
                                              )
                                            }
                                            className='shrink-0 flex items-center gap-1 text-xs disabled:opacity-70'
                                          >
                                            {isAdding ? (
                                              <span className='text-ink-soft'>
                                                Adding...
                                              </span>
                                            ) : status ? (
                                              <span className='flex items-center gap-1 text-sage-deep'>
                                                <Check size={14} />
                                                {status === "added"
                                                  ? "Added"
                                                  : "Already added"}
                                              </span>
                                            ) : (
                                              <span className='text-terra-deep hover:underline'>
                                                Add
                                              </span>
                                            )}
                                          </button>
                                        </div>
                                      )
                                    })}
                                  </>
                                ) : (
                                  <p className='text-xs text-ink-soft px-2 py-1'>
                                    You haven't created any collections yet.
                                  </p>
                                )}

                                <div className='border-t border-[#E4D8C7] pt-2 mt-2'>
                                  {!showCreateCollection ? (
                                    <button
                                      type='button'
                                      onClick={() => {
                                        setShowCreateCollection(true)
                                        setCollectionError("")
                                      }}
                                      className='flex items-center gap-2 px-2 py-2 text-xs font-semibold text-terra-deep hover:text-terra'
                                    >
                                      <Plus size={14} />
                                      Create new collection
                                    </button>
                                  ) : (
                                    <div className='space-y-2'>
                                      <input
                                        type='text'
                                        value={newCollectionName}
                                        onChange={(e) =>
                                          setNewCollectionName(e.target.value)
                                        }
                                        placeholder='Collection name'
                                        maxLength={50}
                                        className='w-full rounded-md border border-[#D9CDBB] bg-[#FBF6EB] px-3 py-2 text-xs outline-none focus:border-terra'
                                      />

                                      <div className='flex gap-2'>
                                        <button
                                          type='button'
                                          onClick={() =>
                                            createCollectionFromRecipe(saved.id)
                                          }
                                          disabled={
                                            creatingCollection ||
                                            !newCollectionName.trim()
                                          }
                                          className='rounded-md bg-terra px-3 py-2 text-xs font-semibold text-[#FBF3E9] disabled:opacity-50'
                                        >
                                          {creatingCollection
                                            ? "Creating..."
                                            : "Create"}
                                        </button>

                                        <button
                                          type='button'
                                          onClick={() => {
                                            setShowCreateCollection(false)
                                            setNewCollectionName("")
                                            setCollectionError("")
                                          }}
                                          className='rounded-md px-3 py-2 text-xs text-ink-soft hover:bg-[#F3E9D9]'
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          {activeTab === "all" && (
                            <button
                              type='button'
                              onClick={() => deleteSavedRecipe(saved)}
                              disabled={deletingRecipe === saved.id}
                              className='mt-3 flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50'
                            >
                              <Trash2 size={14} />
                              {deletingRecipe === saved.id
                                ? "Removing..."
                                : "Remove from saved recipes"}
                            </button>
                          )}
                        </article>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}
