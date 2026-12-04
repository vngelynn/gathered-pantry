import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function GET() {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to view your collections." },
        { status: 401 },
      )
    }

    const collections = await db.orm.public.Collection.where({ userId })
      .orderBy((collection) => collection.createdAt.desc())
      .all()

    return NextResponse.json({ collections })
  } catch (error) {
    console.error("Error retrieving collections:", error)

    return NextResponse.json(
      { error: "Unable to retrieve collections." },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to create a collection." },
        { status: 401 },
      )
    }

    const body = await request.json()
    const name = typeof body.name === "string" ? body.name.trim() : ""

    if (!name) {
      return NextResponse.json(
        { error: "Please enter a collection name." },
        { status: 400 },
      )
    }

    if (name.length > 50) {
      return NextResponse.json(
        { error: "Collection names must be 50 characters or fewer." },
        { status: 400 },
      )
    }

    const existing = await db.orm.public.Collection.first({
      userId,
      name,
    })

    if (existing) {
      return NextResponse.json(
        { error: "You already have a collection with that name." },
        { status: 409 },
      )
    }

    const collection = await db.orm.public.Collection.create({
      name,
      userId,
    })

    return NextResponse.json({ collection }, { status: 201 })
  } catch (error) {
    console.error("Error creating collection:", error)

    return NextResponse.json(
      { error: "Unable to create collection." },
      { status: 500 },
    )
  }
}
