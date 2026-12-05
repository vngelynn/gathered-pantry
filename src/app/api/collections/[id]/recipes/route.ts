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

export async function POST(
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
    const collectionId = Number(id)

    if (!Number.isInteger(collectionId) || collectionId <= 0) {
      return NextResponse.json(
        { error: "Invalid collection ID." },
        { status: 400 },
      )
    }

    const body = await request.json()
    const savedRecipeId = Number(body.savedRecipeId)

    if (!Number.isInteger(savedRecipeId) || savedRecipeId <= 0) {
      return NextResponse.json(
        { error: "Invalid saved recipe ID." },
        { status: 400 },
      )
    }

    // Verify the collection belongs to this user.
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

    // Verify the saved recipe belongs to this user.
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

    // Prevent duplicate entries.
    const existing = await db.orm.public.CollectionRecipe.where({
      collectionId,
      savedRecipeId,
    }).first()

    if (existing) {
      return NextResponse.json(
        { error: "Recipe is already in this collection." },
        { status: 409 },
      )
    }

    const membership = await db.orm.public.CollectionRecipe.create({
      collectionId,
      savedRecipeId,
    })

    return NextResponse.json({ success: true, membership }, { status: 201 })
  } catch (error) {
    console.error("Error adding recipe to collection:", error)

    return NextResponse.json(
      { error: "Unable to add recipe to collection." },
      { status: 500 },
    )
  }
}
