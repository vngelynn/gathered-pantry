"use client"

import { signOut } from "next-auth/react"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { BookOpen, LifeBuoy, LogOut, Settings } from "lucide-react"

type AvatarMenuProps = {
  name?: string | null
  email?: string | null
}
const LINKS = [
  { href: "/recipes", label: "My Recipes", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
  // { href: "/help", label: "Help", icon: LifeBuoy },
] as const

export default function UserMenu({ name, email }: AvatarMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // close on outside click or Escape
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node))
        setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("mousedown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className='relative'>
      <button
        ref={buttonRef}
        type='button'
        onClick={() => setOpen((o) => !o)}
        aria-haspopup='menu'
        aria-expanded={open}
        aria-label='Open account menu'
        className={`flex h-9 w-9 items-center justify-center rounded-full bg-sage-pale font-fraunces text-sm font-semibold text-sage-deep ring-2 transition-all hover:ring-line-strong ${
          open ? "ring-terra" : "ring-transparent"
        }`}
      >
        {name?.charAt(0).toUpperCase()}
      </button>

      {open && (
        <div
          role='menu'
          className='absolute right-0 top-12 z-30 w-[260px] overflow-hidden rounded-2xl bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_18px_40px_rgba(59,46,34,0.16)]'
        >
          <div className='flex items-center gap-3 border-b-[1.5px] border-dashed border-line-strong px-5 py-4'>
            <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-sage-pale font-fraunces text-base font-semibold text-sage-deep'>
              {name?.charAt(0).toUpperCase()}
            </div>
            <div className='min-w-0'>
              <p className='truncate font-fraunces text-[15px] font-semibold text-ink'>
                {name}
              </p>
              <p className='truncate font-inter text-[12px] text-ink-faint'>
                {email}
              </p>
            </div>
          </div>

          <div className='p-2'>
            {LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role='menuitem'
                onClick={() => setOpen(false)}
                className='flex items-center gap-3 rounded-[9px] px-3 py-2.5 font-inter text-[13.5px] font-medium text-ink-soft transition-colors hover:bg-terra-pale hover:text-terra-deep'
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>

          <div className='border-t border-line p-2'>
            <button
              type='button'
              role='menuitem'
              onClick={() => {
                setOpen(false)
                signOut({ callbackUrl: "/" })
              }}
              className='flex w-full items-center gap-3 rounded-[9px] px-3 py-2.5 text-left font-inter text-[13.5px] font-medium text-ink-soft transition-colors hover:bg-cream-deep hover:text-ink'
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
