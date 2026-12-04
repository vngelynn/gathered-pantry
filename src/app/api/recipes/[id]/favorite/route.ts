import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to update favorites." },
        { status: 401 },
      )
    }

    const { id } = await params
    const recipeId = Number(id)

    if (!Number.isInteger(recipeId) || recipeId <= 0) {
      return NextResponse.json({ error: "Invalid recipe ID." }, { status: 400 })
    }

    const body = await request.json()

    if (typeof body.isFavorite !== "boolean") {
      return NextResponse.json(
        { error: "Invalid favorite status." },
        { status: 400 },
      )
    }

    const updated = await db.orm.public.SavedRecipe.where({
      userId,
      recipeId,
    }).update({ isFavorite: body.isFavorite })

    if (!updated) {
      return NextResponse.json(
        { error: "Saved recipe not found." },
        { status: 404 },
      )
    }

    return NextResponse.json({
      isFavorite: updated.isFavorite,
    })
  } catch (error) {
    console.error("Error updating favorite:", error)

    return NextResponse.json(
      { error: "Unable to update favorite." },
      { status: 500 },
    )
  }
}
