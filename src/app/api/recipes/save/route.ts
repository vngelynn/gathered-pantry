import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function POST(request: Request) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "You must be logged in to save recipes." },
        { status: 401 },
      )
    }

    const body = await request.json()
    const recipe = body.recipe

    if (
      !recipe ||
      typeof recipe.url !== "string" ||
      typeof recipe.name !== "string" ||
      !Array.isArray(recipe.ingredients) ||
      !Array.isArray(recipe.instructions)
    ) {
      return NextResponse.json(
        { error: "Invalid recipe data." },
        { status: 400 },
      )
    }

    let existingRecipe = await db.orm.public.Recipe.first({
      url: recipe.url,
    })

    if (!existingRecipe) {
      const servings = Number.parseInt(recipe.servings, 10)

      existingRecipe = await db.orm.public.Recipe.create({
        url: recipe.url,
        name: recipe.name,
        image: recipe.image || null,
        servings: Number.isInteger(servings) && servings > 0 ? servings : null,
        prepTime: recipe.prepTime || null,
        cookTime: recipe.cookTime || null,
        totalTime: recipe.totalTime || null,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions,
      })
    }

    const existingSave = await db.orm.public.SavedRecipe.first({
      userId,
      recipeId: existingRecipe.id,
    })

    if (existingSave) {
      return NextResponse.json(
        { message: "Recipe already saved.", saved: true },
        { status: 200 },
      )
    }

    await db.orm.public.SavedRecipe.create({
      userId,
      recipeId: existingRecipe.id,
    })

    return NextResponse.json(
      { message: "Recipe saved successfully.", saved: true },
      { status: 201 },
    )
  } catch (error) {
    console.error("Save recipe error:", error)

    return NextResponse.json(
      { error: "Something went wrong while saving your recipe." },
      { status: 500 },
    )
  }
}
