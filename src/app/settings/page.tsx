import { auth } from "@/auth"
import { redirect } from "next/navigation"
import SettingsPage from "./SettingsPage"

export default async function Page() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  return (
    <SettingsPage
      initialName={session.user.name ?? ""}
      email={session.user.email ?? ""}
    />
  )
}
