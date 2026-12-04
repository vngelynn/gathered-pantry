import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { db } from "@/prisma/db"

export async function GET() {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: "Please log in to view your saved recipes." },
        { status: 401 },
      )
    }

    const savedRecipes = await db.orm.public.SavedRecipe.where({ userId })
      .include("recipe")
      .orderBy((savedRecipe) => savedRecipe.createdAt.desc())
      .all()

    return NextResponse.json({
      recipes: savedRecipes,
    })
  } catch (error) {
    console.error("Error retrieving saved recipes:", error)

    return NextResponse.json(
      { error: "Unable to retrieve your saved recipes." },
      { status: 500 },
    )
  }
}
