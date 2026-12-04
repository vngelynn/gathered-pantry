import { NextResponse } from "next/server"
import { extractRecipe } from "../../../lib/recipeExtractor"
import { db } from "@/prisma/db"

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

    // Validate the URL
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

    // 1. Check whether the recipe already exists in the database
    const existingRecipe = await db.orm.public.Recipe.first({
      url,
    })

    // 2. Return the existing recipe if found
    if (existingRecipe) {
      console.log("Recipe found in database:", existingRecipe.name)

      return NextResponse.json({
        recipe: existingRecipe,
        source: "database",
      })
    }

    // 3. Otherwise, extract the recipe from the website
    console.log("Recipe not found in database. Extracting:", url)

    const extractedRecipe = await extractRecipe(url)

    return NextResponse.json({
      recipe: extractedRecipe,
      source: "extraction",
    })
  } catch (error) {
    console.error("Recipe extraction error:", error)

    return NextResponse.json(
      { error: "Unable to retrieve this recipe. Please try another URL." },
      { status: 500 },
    )
  }
}
