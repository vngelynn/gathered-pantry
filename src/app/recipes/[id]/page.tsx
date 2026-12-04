"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import RecipeDisplay from "@/components/RecipeDisplay"
import type { Recipe } from "@/components/types"

export default function SavedRecipePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const { id } = await params

        const response = await fetch(`/api/recipes/${id}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || "Unable to load recipe.")
        }

        setRecipe(data.recipe)
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong.",
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRecipe()
  }, [params])

  return (
    <main className='min-h-screen w-full bg-cream text-ink'>
      <div className='max-w-5xl mx-auto px-6 md:px-10 py-10'>
        <Link
          href='/recipes'
          className='inline-flex items-center gap-1.5 text-sm font-medium mb-8 text-ink-soft hover:text-ink'
        >
          <ChevronLeft size={15} />
          Back to saved recipes
        </Link>

        {loading && <p className='text-sm text-ink-soft'>Loading recipe...</p>}

        {error && (
          <p className='text-sm text-red-700' role='alert'>
            {error}
          </p>
        )}

        {recipe && <RecipeDisplay recipe={recipe} />}
      </div>
    </main>
  )
}
