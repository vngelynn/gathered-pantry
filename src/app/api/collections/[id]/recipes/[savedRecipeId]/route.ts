import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; savedRecipeId: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      )
    }

    const { id, savedRecipeId } = await params
    const collectionId = Number(id)
    const savedRecipeIdNumber = Number(savedRecipeId)

    if (
      !Number.isInteger(collectionId) ||
      !Number.isInteger(savedRecipeIdNumber)
    ) {
      return NextResponse.json(
        { error: "Invalid collection or recipe ID." },
        { status: 400 },
      )
    }

    const collection = await db.orm.public.Collection.first({
      id: collectionId,
      userId,
    })

    if (!collection) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 },
      )
    }

    const savedRecipe = await db.orm.public.SavedRecipe.first({
      id: savedRecipeIdNumber,
      userId,
    })

    if (!savedRecipe) {
      return NextResponse.json(
        { error: "Saved recipe not found." },
        { status: 404 },
      )
    }

    const membership = await db.orm.public.CollectionRecipe.first({
      collectionId,
      savedRecipeId: savedRecipeIdNumber,
    })

    if (!membership) {
      return NextResponse.json(
        { error: "Recipe is not in this collection." },
        { status: 404 },
      )
    }

    await db.orm.public.CollectionRecipe.where({
      collectionId,
      savedRecipeId: savedRecipeIdNumber,
    }).delete()

    return NextResponse.json({
      message: "Recipe removed from collection.",
    })
  } catch (error) {
    console.error("Remove recipe from collection error:", error)

    return NextResponse.json(
      { error: "Something went wrong while removing the recipe." },
      { status: 500 },
    )
  }
}
