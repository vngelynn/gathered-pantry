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
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      )
    }

    const { id } = await params
    const collectionId = Number(id)

    if (!Number.isInteger(collectionId)) {
      return NextResponse.json(
        { error: "Invalid collection ID." },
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

    // Remove the collection's recipe associations first.
    await db.orm.public.CollectionRecipe.where({ collectionId }).delete()

    // Then delete the collection itself.
    await db.orm.public.Collection.where({ id: collectionId, userId }).delete()

    return NextResponse.json({
      message: "Collection deleted successfully.",
    })
  } catch (error) {
    console.error("Delete collection error:", error)

    return NextResponse.json(
      { error: "Something went wrong while deleting the collection." },
      { status: 500 },
    )
  }
}
