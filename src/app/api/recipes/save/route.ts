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
    const collectionIds = body.collectionIds ?? []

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

    if (
      !Array.isArray(collectionIds) ||
      !collectionIds.every(
        (id: unknown) => Number.isInteger(id) && Number(id) > 0,
      )
    ) {
      return NextResponse.json(
        { error: "Invalid collection selection." },
        { status: 400 },
      )
    }

    const uniqueCollectionIds = [...new Set<number>(collectionIds)]

    // Verify that every selected collection belongs to this user.
    for (const collectionId of uniqueCollectionIds) {
      const collection = await db.orm.public.Collection.where({
        id: collectionId,
        userId,
      }).first()

      if (!collection) {
        return NextResponse.json(
          { error: "One or more selected collections were not found." },
          { status: 404 },
        )
      }
    }

    // Find or create the recipe.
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

    // Find or create the user's saved recipe.
    let savedRecipe = await db.orm.public.SavedRecipe.first({
      userId,
      recipeId: existingRecipe.id,
    })

    const alreadySaved = !!savedRecipe

    if (!savedRecipe) {
      savedRecipe = await db.orm.public.SavedRecipe.create({
        userId,
        recipeId: existingRecipe.id,
      })
    }

    // Add the saved recipe to each selected collection.
    for (const collectionId of uniqueCollectionIds) {
      const existingMembership = await db.orm.public.CollectionRecipe.first({
        collectionId,
        savedRecipeId: savedRecipe.id,
      })

      if (!existingMembership) {
        await db.orm.public.CollectionRecipe.create({
          collectionId,
          savedRecipeId: savedRecipe.id,
        })
      }
    }

    return NextResponse.json(
      {
        message: alreadySaved
          ? "Recipe already saved. Collections updated."
          : "Recipe saved successfully.",
        saved: true,
        savedRecipeId: savedRecipe.id,
      },
      { status: alreadySaved ? 200 : 201 },
    )
  } catch (error) {
    console.error("Save recipe error:", error)

    return NextResponse.json(
      { error: "Something went wrong while saving your recipe." },
      { status: 500 },
    )
  }
}
