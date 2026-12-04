"use client"
import { Eye } from "lucide-react"
import { useState } from "react"
import type { Recipe } from "./types"

type PreviewNoticeProps = {
  recipe: Recipe
  isSaved: boolean
  onSaved: () => void
}

export default function PreviewNotice({
  recipe,
  isSaved,
  onSaved,
}: PreviewNoticeProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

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
        body: JSON.stringify({ recipe }),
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
        <div className='flex gap-2.5'>
          <button
            onClick={handleSave}
            disabled={isSaving || success}
            className='font-semibold text-[13.5px] rounded-lg px-4.5 py-2.5 bg-terra text-[#FBF3E9] font-inter'
          >
            {isSaving ? "Saving..." : success ? "Saved!" : "Save Recipe"}
          </button>
          {error && <p className='text-red-600 text-sm mt-2'>{error}</p>}
        </div>
      )}
    </div>
  )
}
