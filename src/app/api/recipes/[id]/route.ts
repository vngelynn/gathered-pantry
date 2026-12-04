import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to view this recipe." },
        { status: 401 },
      )
    }

    const { id } = await params
    const recipeId = Number(id)

    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      return NextResponse.json({ error: "Invalid recipe ID." }, { status: 400 })
    }

    const savedRecipe = await db.orm.public.SavedRecipe.where({
      userId,
      recipeId,
    })
      .include("recipe")
      .first()

    if (!savedRecipe) {
      return NextResponse.json(
        { error: "Recipe not found in your saved recipes." },
        { status: 404 },
      )
    }

    return NextResponse.json({ recipe: savedRecipe.recipe })
  } catch (error) {
    console.error("Error retrieving recipe:", error)

    return NextResponse.json(
      { error: "Unable to retrieve this recipe." },
      { status: 500 },
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 })
    }

    const { id } = await params
    const recipeId = Number(id)

    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      return NextResponse.json({ error: "Invalid recipe ID." }, { status: 400 })
    }

    const savedRecipe = await db.orm.public.SavedRecipe.where({
      userId,
      recipeId,
    }).first()

    if (!savedRecipe) {
      return NextResponse.json(
        { error: "Saved recipe not found." },
        { status: 404 },
      )
    }

    await db.orm.public.CollectionRecipe.where({
      savedRecipeId: savedRecipe.id,
    }).deleteAll()

    await db.orm.public.SavedRecipe.where({
      id: savedRecipe.id,
      userId,
    }).delete()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting saved recipe:", error)
    return NextResponse.json(
      { error: "Unable to delete saved recipe." },
      { status: 500 },
    )
  }
}
