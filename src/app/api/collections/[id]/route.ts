import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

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

    await db.orm.public.CollectionRecipe.where({ collectionId }).deleteAll()

    await db.orm.public.Collection.where({ id: collectionId, userId }).delete()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting collection:", error)
    return NextResponse.json(
      { error: "Unable to delete collection." },
      { status: 500 },
    )
  }
}
