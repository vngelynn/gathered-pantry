"use client"

import { Eye, FolderPlus } from "lucide-react"
import { useEffect, useState } from "react"
import type { Recipe } from "./types"

type PreviewNoticeProps = {
  recipe: Recipe
  isSaved: boolean
  onSaved: () => void
}

type Collection = {
  id: number
  name: string
}

export default function PreviewNotice({
  recipe,
  isSaved,
  onSaved,
}: PreviewNoticeProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [collections, setCollections] = useState<Collection[]>([])
  const [selectedCollections, setSelectedCollections] = useState<number[]>([])

  useEffect(() => {
    async function fetchCollections() {
      try {
        const response = await fetch("/api/collections")
        if (!response.ok) return

        const data = await response.json()
        setCollections(data.collections ?? [])
      } catch (error) {
        console.error("Unable to load collections:", error)
      }
    }

    fetchCollections()
  }, [])

  const toggleCollection = (id: number) => {
    setSelectedCollections((current) =>
      current.includes(id)
        ? current.filter((collectionId) => collectionId !== id)
        : [...current, id],
    )
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      setError("")
      setSuccess(false)

      const response = await fetch("/api/recipes/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipe,
          collectionIds: selectedCollections,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Unable to save recipe.")
      }

      setSuccess(true)
      onSaved()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className='py-5 mb-20 border-t-[1.5px] border-b-[1.5px] border-dashed border-line-strong'>
      <div className='flex items-center gap-1.5 text-[11.5px] font-bold uppercase mb-2 tracking-[0.12em] text-terra-deep font-inter'>
        <Eye size={13} />
        {isSaved ? "Already saved!" : "Unsaved preview"}
      </div>

      <p className='text-[14.5px] mb-4 text-ink-soft font-inter'>
        {isSaved
          ? "This recipe is already in your collection. You can access it anytime from your saved recipes."
          : "Save this recipe to access it later. Otherwise, if you leave this page, you'll need to import the recipe URL again."}
      </p>

      {!isSaved && (
        <div className='space-y-4'>
          {collections.length > 0 && (
            <div className='space-y-2'>
              <div className='flex items-center gap-1.5 text-[13px] font-semibold text-ink font-inter'>
                <FolderPlus size={15} />
                Add to collection
                <span className='font-normal text-ink-soft'>(optional)</span>
              </div>

              <div className='flex flex-wrap gap-2'>
                {collections.map((collection) => (
                  <label
                    key={collection.id}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-inter cursor-pointer transition ${
                      selectedCollections.includes(collection.id)
                        ? "border-terra bg-terra/10 text-terra-deep"
                        : "border-line bg-card text-ink-soft"
                    }`}
                  >
                    <input
                      type='checkbox'
                      checked={selectedCollections.includes(collection.id)}
                      onChange={() => toggleCollection(collection.id)}
                      className='accent-[#AD6A4E]'
                    />
                    {collection.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className='flex flex-wrap items-center gap-2.5'>
            <button
              onClick={handleSave}
              disabled={isSaving || success}
              className='font-semibold text-[13.5px] rounded-lg px-4.5 py-2.5 bg-terra text-[#FBF3E9] font-inter disabled:opacity-60'
            >
              {isSaving ? "Saving..." : success ? "Saved!" : "Save Recipe"}
            </button>

            {error && <p className='text-red-600 text-sm'>{error}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
