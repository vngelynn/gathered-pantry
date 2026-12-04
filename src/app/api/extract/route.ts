import { NextResponse } from "next/server"
import { extractRecipe } from "../../../lib/recipeExtractor"
import { db } from "@/prisma/db"
import { auth } from "@/auth"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const url = typeof body.url === "string" ? body.url.trim() : ""

    if (!url) {
      return NextResponse.json(
        { error: "Please provide a recipe URL." },
        { status: 400 },
      )
    }

    let parsedUrl: URL

    try {
      parsedUrl = new URL(url)
    } catch {
      return NextResponse.json(
        { error: "Please enter a valid URL." },
        { status: 400 },
      )
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return NextResponse.json(
        { error: "Please enter a valid HTTP or HTTPS URL." },
        { status: 400 },
      )
    }

    const existingRecipe = await db.orm.public.Recipe.first({ url })

    if (existingRecipe) {
      const session = await auth()
      const userId = session?.user?.id

      let isSaved = false

      if (userId) {
        const savedRecipe = await db.orm.public.SavedRecipe.first({
          userId,
          recipeId: existingRecipe.id,
        })

        isSaved = !!savedRecipe
      }

      return NextResponse.json({
        recipe: existingRecipe,
        source: "database",
        isSaved,
      })
    }

    const extractedRecipe = await extractRecipe(url)

    return NextResponse.json({
      recipe: extractedRecipe,
      source: "extraction",
      isSaved: false,
    })
  } catch (error) {
    console.error("Recipe extraction error:", error)

    return NextResponse.json(
      { error: "Unable to retrieve this recipe. Please try another URL." },
      { status: 500 },
    )
  }
}
