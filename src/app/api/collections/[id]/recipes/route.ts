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
        { error: "Please log in to view this collection." },
        { status: 401 },
      )
    }

    const { id } = await params
    const collectionId = Number(id)

    if (!Number.isInteger(collectionId) || collectionId <= 0) {
      return NextResponse.json(
        { error: "Invalid collection ID." },
        { status: 400 },
      )
    }

    const collection = await db.orm.public.Collection.where({
      id: collectionId,
      userId,
    }).first()

    if (!collection) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 },
      )
    }

    const memberships = await db.orm.public.CollectionRecipe.where({
      collectionId,
    }).all()

    const recipes = await Promise.all(
      memberships.map(async (membership) => {
        const savedRecipe = await db.orm.public.SavedRecipe.where({
          id: membership.savedRecipeId,
          userId,
        })
          .include("recipe")
          .first()

        return savedRecipe
          ? {
              ...savedRecipe,
              collectionRecipeId: membership.id,
            }
          : null
      }),
    )

    return NextResponse.json({
      collection,
      recipes: recipes.filter(Boolean),
    })
  } catch (error) {
    console.error("Error retrieving collection recipes:", error)

    return NextResponse.json(
      { error: "Unable to retrieve this collection." },
      { status: 500 },
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; savedRecipeId: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json({ error: "Please log in." }, { status: 401 })
    }

    const { id, savedRecipeId: savedRecipeIdParam } = await params
    const collectionId = Number(id)
    const savedRecipeId = Number(savedRecipeIdParam)

    if (
      !Number.isInteger(collectionId) ||
      collectionId <= 0 ||
      !Number.isInteger(savedRecipeId) ||
      savedRecipeId <= 0
    ) {
      return NextResponse.json({ error: "Invalid ID." }, { status: 400 })
    }

    const collection = await db.orm.public.Collection.where({
      id: collectionId,
      userId,
    }).first()

    if (!collection) {
      return NextResponse.json(
        { error: "Collection not found." },
        { status: 404 },
      )
    }

    const savedRecipe = await db.orm.public.SavedRecipe.where({
      id: savedRecipeId,
      userId,
    }).first()

    if (!savedRecipe) {
      return NextResponse.json(
        { error: "Saved recipe not found." },
        { status: 404 },
      )
    }

    const removed = await db.orm.public.CollectionRecipe.where({
      collectionId,
      savedRecipeId,
    }).delete()

    if (!removed) {
      return NextResponse.json(
        { error: "Recipe not found in this collection." },
        { status: 404 },
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error removing recipe from collection:", error)
    return NextResponse.json(
      { error: "Unable to remove recipe from collection." },
      { status: 500 },
    )
  }
}
