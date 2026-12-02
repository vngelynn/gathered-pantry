"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import Field from "../../components/Field"
import GoogleButton from "@/components/GoogleButton"

export default function SignUpPage() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Create the database account
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Unable to create your account.")
        return
      }

      // Automatically sign in after successful registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        redirectTo: "/",
      })

      if (!result || result.error) {
        setError(
          "Your account was created, but automatic login failed. Please log in.",
        )
        return
      }

      router.push(result.url || "/")
      router.refresh()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex items-center justify-center px-6 bg-cream text-ink font-lora'>
      <div className='w-full max-w-[420px] text-center'>
        <h1 className='mb-7 font-fraunces text-[32px] font-medium italic'>
          Start your{" "}
          <Link className='logo text-2xl font-semibold not-italic' href='/'>
            gathered pantry
          </Link>
        </h1>

        <p className='mb-8 text-[15px] text-ink-soft'>
          Save your first recipe in under a minute.
        </p>

        <form onSubmit={handleSubmit} className='text-left'>
          <Field
            label='Name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder='Emily'
          />
          <Field
            label='Email'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='you@example.com'
          />

          <Field
            label='Password'
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder='At least 8 characters'
            inputRight={
              <button
                type='button'
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className='absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-ink-soft transition-colors hover:text-ink'
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            }
          />

          <button
            type='button'
            onClick={() => setShowPassword((s) => !s)}
            className='mb-4 text-xs text-terra-deep hover:underline'
          >
            {showPassword ? "Hide password" : "Show password"}
          </button>

          {error && (
            <p role='alert' className='mb-4 text-sm text-red-700'>
              {error}
            </p>
          )}

          <button
            type='submit'
            disabled={loading}
            className='w-full py-3.5 rounded-[9px] font-semibold text-[15px] mb-3 mt-4 text-light transition-colors hover:bg-terra-deep font-inter bg-terra disabled:opacity-60'
          >
            {loading ? "Creating account..." : "Create My Account"}
          </button>
        </form>

        <div className='flex items-center gap-3 my-5 text-ink-faint font-inter text-xs'>
          <div className='flex-1 h-px bg-line' />
          or
          <div className='flex-1 h-px bg-line' />
        </div>

        <GoogleButton />

        <p className='mt-8 text-[13px] text-ink-faint font-inter'>
          By continuing, you agree to our{" "}
          <a className='font-semibold text-terra-deep'>Terms of Use</a> and{" "}
          <a className='font-semibold text-terra-deep'>Privacy Policy</a>.
        </p>

        <p className='mt-5 text-[13.5px] text-ink-soft font-inter mb-4'>
          Already have an account?{" "}
          <Link
            className='font-semibold text-terra-deep hover:underline'
            href='/login'
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
