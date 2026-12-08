import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const savedRecipeId = Number(id)

    if (!Number.isInteger(savedRecipeId) || savedRecipeId <= 0) {
      return NextResponse.json(
        { error: "Invalid saved recipe ID" },
        { status: 400 },
      )
    }

    // Confirm this saved recipe belongs to the current user.
    const savedRecipe = await db.orm.public.SavedRecipe.where({
      id: savedRecipeId,
      userId,
    }).first()

    if (!savedRecipe) {
      return NextResponse.json(
        { error: "Saved recipe not found" },
        { status: 404 },
      )
    }

    // Remove the recipe from any collections first.
    await db.orm.public.CollectionRecipe.where({ savedRecipeId }).delete()

    // Remove the user's saved recipe entry.
    await db.orm.public.SavedRecipe.where({
      id: savedRecipeId,
      userId,
    }).delete()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete saved recipe error:", error)

    return NextResponse.json(
      { error: "Unable to delete saved recipe" },
      { status: 500 },
    )
  }
}
