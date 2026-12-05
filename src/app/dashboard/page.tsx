"use client"

import type { LucideIcon } from "lucide-react"
import {
  BookOpen,
  ChefHat,
  ChevronRight,
  Folder,
  Heart,
  Plus,
  Search,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

type StatCardProps = {
  label: string
  value: number
  icon: LucideIcon
}

type SavedRecipe = {
  id: number
  isFavorite: boolean
  createdAt: string
  recipe: {
    id: number
    name: string
    url: string
    image?: string | null
    prepTime?: string | null
    cookTime?: string | null
  }
}

type Collection = {
  id: number
  name: string
  createdAt: string
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className='flex items-center gap-4 rounded-2xl px-6 py-5 flex-1 bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
      <div className='w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 bg-sage-pale'>
        <Icon size={19} className='text-sage-deep' />
      </div>
      <div>
        <div className='font-fraunces font-semibold text-[24px] leading-none'>
          {value}
        </div>
        <div className='text-[12.5px] mt-1 text-ink-soft font-inter'>
          {label}
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)

  const favorites = savedRecipes.filter((saved) => saved.isFavorite)

  const recentRecipes = [...savedRecipes]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 3)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [recipesResponse, collectionsResponse] = await Promise.all([
          fetch("/api/recipes/saved"),
          fetch("/api/collections"),
        ])

        const recipesData = await recipesResponse.json()
        const collectionsData = await collectionsResponse.json()

        if (!recipesResponse.ok) {
          throw new Error(recipesData.error || "Unable to load recipes.")
        }

        if (!collectionsResponse.ok) {
          throw new Error(
            collectionsData.error || "Unable to load collections.",
          )
        }

        const recipes = Array.isArray(recipesData)
          ? recipesData
          : (recipesData.savedRecipes ?? recipesData.recipes ?? [])

        setSavedRecipes(recipes)
        setCollections(collectionsData.collections)
      } catch (error) {
        console.error("Dashboard loading error:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const greeting = useMemo(getGreeting, [])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [collectionName, setCollectionName] = useState("")
  const [creatingCollection, setCreatingCollection] = useState(false)
  const [collectionError, setCollectionError] = useState("")

  async function handleCreateCollection(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const name = collectionName.trim()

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

      setCollections((current) => [...current, data.collection])
      setCollectionName("")
      setShowCreateForm(false)
    } catch (error) {
      setCollectionError(
        error instanceof Error ? error.message : "Unable to create collection.",
      )
    } finally {
      setCreatingCollection(false)
    }
  }

  return (
    <div className='bg-cream text-ink font-lora'>
      <div className='max-w-5xl mx-auto px-10 pb-24'>
        {/* greeting + quick clip */}
        <div className='flex flex-wrap items-center justify-between gap-6 mb-10'>
          <div>
            <h1 className='font-fraunces font-medium text-[34px] mb-1'>
              {greeting}
              <span className='text-terra-deep italic font-normal'>.</span>
            </h1>
            <p className='text-[15px] text-ink-soft'>
              Here's what's cooking in your gathered pantry.
            </p>
          </div>
        </div>

        {/* search */}
        <div className='flex items-center gap-3 rounded-full px-5 mb-10 bg-card border-[1.5px] border-line shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
          <Search size={16} className='text-ink-faint' />
          <input
            type='text'
            placeholder='Search your recipes…'
            className='flex-1 py-3.5 bg-transparent outline-none text-[14.5px] font-inter text-ink'
          />
        </div>

        {/* stats + collections */}
        <div className='flex flex-wrap gap-4 mb-12'>
          <Link
            href='/recipes'
            className='flex-1 min-w-[190px] transition hover:-translate-y-0.5'
          >
            <StatCard
              label='Recipes saved'
              value={savedRecipes.length}
              icon={BookOpen}
            />
          </Link>

          <Link
            href='/favorites'
            className='flex-1 min-w-[190px] transition hover:-translate-y-0.5'
          >
            <StatCard label='Favorites' value={favorites.length} icon={Heart} />
          </Link>

          {collections.length > 0 && (
            <Link
              href='/recipes?tab=collections'
              className='flex-1 min-w-[190px] transition hover:-translate-y-0.5'
            >
              <StatCard
                label={`Collection${collections.length !== 1 ? "s" : ""}`}
                value={collections.length}
                icon={Folder}
              />
            </Link>
          )}

          <button
            type='button'
            onClick={() => {
              setShowCreateForm((prev) => !prev)
              setCollectionError("")
            }}
            className='flex-1 min-w-[190px] flex items-center gap-4 rounded-2xl px-6 py-5 bg-card border border-dashed border-line transition hover:-translate-y-0.5 hover:border-terra'
          >
            <div className='w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 bg-sage-pale'>
              <Plus size={19} className='text-sage-deep' />
            </div>
            <div className='text-left'>
              <div className='font-fraunces font-semibold text-[17px]'>
                New collection
              </div>
              <div className='text-[12.5px] mt-1 text-ink-soft font-inter'>
                Organize your recipes
              </div>
            </div>
          </button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreateCollection}
            className='mb-12 rounded-2xl bg-card p-5 border border-line'
          >
            <h3 className='font-fraunces font-semibold text-[17px] mb-3'>
              Create a collection
            </h3>

            <div className='flex flex-col sm:flex-row gap-3'>
              <input
                autoFocus
                type='text'
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                placeholder='e.g. Weeknight Dinners'
                maxLength={50}
                className='flex-1 min-w-0 rounded-xl border border-line bg-cream px-4 py-3 text-[13px] font-inter outline-none focus:border-terra'
              />

              <button
                type='submit'
                disabled={creatingCollection || !collectionName.trim()}
                className='rounded-xl bg-terra text-light px-5 py-3 text-[13px] font-semibold font-inter disabled:opacity-50'
              >
                {creatingCollection ? "Creating..." : "Create"}
              </button>
            </div>

            {collectionError && (
              <p className='text-sm text-red-700 mt-3 font-inter'>
                {collectionError}
              </p>
            )}
          </form>
        )}

        {/* recently added + suggestion */}
        <div className='grid md:grid-cols-[1.3fr_1fr] gap-8'>
          <div>
            <div className='flex items-center justify-between mb-5'>
              <h2 className='font-fraunces font-semibold text-[21px] m-0'>
                Recently added
              </h2>

              <Link
                href='/recipes?sort=recent'
                className='flex items-center gap-1 text-[13.5px] font-semibold text-terra-deep font-inter'
              >
                View all <ChevronRight size={14} />
              </Link>
            </div>

            <div className='flex flex-col gap-3'>
              {recentRecipes.length > 0 ? (
                recentRecipes.map((saved) => (
                  <Link
                    key={saved.id}
                    href={`/recipes/${saved.recipe.id}`}
                    className='flex items-center gap-4 rounded-2xl px-4 py-3 bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)] transition hover:-translate-y-0.5'
                  >
                    {saved.recipe.image ? (
                      <img
                        src={saved.recipe.image}
                        alt={saved.recipe.name}
                        className='w-12 h-12 rounded-[10px] object-cover flex-shrink-0'
                      />
                    ) : (
                      <div className='w-12 h-12 rounded-[10px] bg-sage-pale flex items-center justify-center flex-shrink-0'>
                        <BookOpen size={19} className='text-sage-deep' />
                      </div>
                    )}

                    <div className='flex-1 min-w-0'>
                      <h4 className='font-fraunces font-semibold text-[15px] mb-[2px] truncate'>
                        {saved.recipe.name}
                      </h4>
                      <p className='text-[12px] text-ink-faint font-inter'>
                        {saved.recipe.prepTime || "Saved recipe"}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className='text-sm text-ink-soft font-inter py-4'>
                  Your recently saved recipes will appear here.
                </p>
              )}
            </div>
          </div>

          {/* suggestion card */}
          <div className='rounded-2xl p-7 text-center flex flex-col items-center justify-center bg-[linear-gradient(160deg,var(--color-sage-pale)_0%,var(--color-cream-deep)_100%)] shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
            <ChefHat size={30} className='text-terra-deep' />
            <p className='text-[11.5px] font-bold uppercase my-2 text-terra-deep tracking-widest font-inter'>
              Haven't made in a while
            </p>
            <h3 className='font-fraunces italic font-medium text-[21px] mb-2'>
              Salt Bread
            </h3>
            <p className='text-[13.5px] mb-5 text-ink-soft font-inter'>
              Is it thyme to spice things up?
            </p>
            <button className='px-5 py-2.5 rounded-[9px] font-semibold text-[13.5px] bg-terra text-light font-inter'>
              View recipe
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
