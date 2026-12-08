"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { ChevronLeft, Download, Check } from "lucide-react"

type Units = "us" | "metric"

type Preferences = {
  units: Units
  keepScreenAwake: boolean
  checkOffIngredients: boolean
  autoSaveClips: boolean
  weeklyDigest: boolean
}

type SettingsPageProps = {
  initialName: string
  email: string | null
  initialPreferences?: Preferences
  onSaveProfile?: (name: string) => void
  onSavePreferences?: (prefs: Preferences) => void
  onExport?: () => void
  onDeleteAccount?: () => void
}

const DEFAULT_PREFS: Preferences = {
  units: "us",
  keepScreenAwake: true,
  checkOffIngredients: true,
  autoSaveClips: false,
  weeklyDigest: false,
}

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "cooking", label: "Cooking" },
  { id: "clipping", label: "Clipping" },
  { id: "data", label: "Your data" },
  { id: "account", label: "Account" },
] as const

/* ---------- small building blocks ---------- */

function Section({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  note?: string
  children: ReactNode
}) {
  return (
    <section id={id} className='mb-8 scroll-mt-8'>
      <div className='mb-3 px-1'>
        <h2 className='font-fraunces text-[21px] font-semibold text-ink'>
          {title}
        </h2>
        {note && (
          <p className='mt-0.5 font-inter text-[13.5px] text-ink-soft'>
            {note}
          </p>
        )}
      </div>
      <div className='rounded-2xl bg-card px-7 py-2 shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
        {children}
      </div>
    </section>
  )
}

function Row({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className='flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-line py-5 last:border-b-0'>
      <div className='min-w-0 max-w-md'>
        <p className='font-inter text-[14.5px] font-semibold text-ink'>
          {label}
        </p>
        {hint && (
          <p className='mt-0.5 font-inter text-[13px] leading-relaxed text-ink-soft'>
            {hint}
          </p>
        )}
      </div>
      <div className='flex-shrink-0'>{children}</div>
    </div>
  )
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type='button'
      role='switch'
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${
        checked ? "bg-sage-deep" : "bg-line-strong"
      }`}
    >
      <span
        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-card shadow-[0_1px_3px_rgba(59,46,34,0.3)] transition-transform duration-300 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  )
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (next: T) => void
}) {
  return (
    <div role='radiogroup' className='flex rounded-full bg-cream-deep p-1'>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type='button'
            role='radio'
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-4 py-1.5 font-inter text-[13px] font-semibold transition-colors ${
              active
                ? "bg-card text-ink shadow-[0_1px_4px_rgba(59,46,34,0.12)]"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

const outlineBtn =
  "rounded-[9px] border-[1.5px] border-line-strong px-4 py-2 font-inter text-[13px] font-semibold text-ink transition-all duration-300 hover:-translate-y-px hover:border-terra hover:bg-terra-pale hover:text-terra-deep"

/* ---------- page ---------- */

export default function SettingsPage({
  initialName,
  email,
  initialPreferences = DEFAULT_PREFS,
  onSaveProfile = () => {},
  onSavePreferences = () => {},
  onExport = () => {},
  onDeleteAccount = () => {},
}: SettingsPageProps) {
  const [prefs, setPrefs] = useState<Preferences>(initialPreferences)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleteText, setDeleteText] = useState("")

  const [name, setName] = useState(initialName)
  const [savedName, setSavedName] = useState(initialName)
  const trimmedName = name.trim()
  const nameDirty =
    trimmedName !== "" && trimmedName !== (savedName ?? "").trim()

  // preferences save the moment you flip them, so there's no "Save" button to forget
  const setPref = <K extends keyof Preferences>(
    key: K,
    value: Preferences[K],
  ) => {
    const next = { ...prefs, [key]: value }
    setPrefs(next)
    onSavePreferences(next)
  }

  return (
    <div className='min-h-screen bg-cream font-lora text-ink'>
      <div className='mx-auto max-w-5xl px-10 pb-24'>
        <Link
          href='/dashboard'
          className='mb-6 inline-flex items-center gap-1.5 font-inter text-sm font-medium text-ink-soft hover:text-ink'
        >
          <ChevronLeft size={15} />
          Back
        </Link>

        <header className='mb-10'>
          <p className='-rotate-1 font-gaegu text-xl font-bold text-terra-deep'>
            make it yours
          </p>
          <h1 className='font-fraunces text-[38px] font-medium italic leading-tight'>
            Settings
          </h1>
        </header>

        <div className='grid gap-12 md:grid-cols-[170px_1fr]'>
          {/* section nav */}
          <nav aria-label='Settings sections' className='hidden md:block'>
            <ul className='sticky top-8 flex flex-col gap-1 font-inter text-[14px]'>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className='block rounded-[9px] px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-sage-pale hover:text-sage-deep'
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            {/* PROFILE */}
            <Section id='profile' title='Profile'>
              {/* TODO: implement changeand display name
              <Row label='Name' hint='This is how gathered pantry greets you.'>
                <div className='flex items-center gap-2.5'>
                  <input
                    type='text'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-label='Display name'
                    className='w-48 rounded-[9px] border-[1.5px] border-line bg-white px-3.5 py-2.5 font-lora text-[15px] text-ink outline-none focus:border-sage-deep'
                  />
                  <button
                    type='button'
                    disabled={!nameDirty}
                    onClick={() => {
                      const trimmed = name.trim()
                      setSavedName(trimmed)
                      setName(trimmed)
                      onSaveProfile(trimmed)
                    }}
                    className='rounded-[9px] bg-terra px-4 py-2.5 font-inter text-[13px] font-semibold text-light transition-colors hover:bg-terra-deep disabled:cursor-default disabled:bg-line disabled:text-ink-faint'
                  >
                    Save
                  </button>
                </div>
              </Row> */}
              <Row
                label='Email'
                // hint='Used to log in. Contact us to change it.'
              >
                <span className='font-inter text-[14px] text-ink-soft'>
                  {email}
                </span>
              </Row>
            </Section>

            {/* COOKING */}
            {/* <Section
              id='cooking'
              title='Cooking'
              note="How recipes look while you're at the stove."
            >
              <Row
                label='Measurements'
                hint='Converts ingredient amounts when a recipe uses the other system.'
              >
                <Segmented<Units>
                  value={prefs.units}
                  onChange={(v) => setPref("units", v)}
                  options={[
                    { value: "us", label: "US" },
                    { value: "metric", label: "Metric" },
                  ]}
                />
              </Row> */}

            {/* TODO: stretch feature for mobile
              <Row
                label='Keep phone awake'
                hint='Stops your screen from locking while a recipe is open.'
              >
                <Toggle
                  label='Keep screen awake'
                  checked={prefs.keepScreenAwake}
                  onChange={(v) => setPref("keepScreenAwake", v)}
                />
              </Row> */}
            {/* </Section> */}

            {/* CLIPPING */}
            {/* <Section
              id='clipping'
              title='Clipping'
              note='What happens after you paste a link.'
            >
              <Row
                label='Save clipped recipes automatically'
                hint='Skips the unsaved preview and goes straight to your gathered pantry.'
              >
                <Toggle
                  label='Save clipped recipes automatically'
                  checked={prefs.autoSaveClips}
                  onChange={(v) => setPref("autoSaveClips", v)}
                />
              </Row>
              <Row
                label='Weekly digest'
                hint="A Sunday email with recipes you haven't made in a while."
              >
                <Toggle
                  label='Weekly digest'
                  checked={prefs.weeklyDigest}
                  onChange={(v) => setPref("weeklyDigest", v)}
                />
              </Row>
            </Section> */}

            {/* DATA */}
            {/* <Section
              id='data'
              title='Your data'
              note='Your recipes are yours. Take them with you any time.'
            >
              <Row
                label='Export recipes'
                hint="Download everything you've saved as a file."
              >
                <button
                  type='button'
                  onClick={onExport}
                  className={`${outlineBtn} flex items-center gap-2`}
                >
                  <Download size={14} />
                  Export
                </button>
              </Row>
            </Section> */}

            {/* ACCOUNT */}
            <Section id='account' title='Account'>
              {/* <Row
                label='Password'
                hint="We'll email you a link to set a new one."
              >
                <button type='button' className={outlineBtn}>
                  Send reset link
                </button>
              </Row> */}
              {/* TODO: stretch feature for multiple devices
              <Row
                label='Sign out everywhere'
                hint='Logs you out on every device, including this one.'
              >
                <button type='button' className={outlineBtn}>
                  Sign out all
                </button>
              </Row> */}

              {/* danger zone: kept visually quiet, and gated behind typing a word */}
              <div className='py-5'>
                <p className='font-inter text-[14.5px] font-semibold text-ink'>
                  Delete account
                </p>
                <p className='mt-0.5 max-w-md font-inter text-[13px] leading-relaxed text-ink-soft'>
                  This removes your profile and every saved recipe. It can't be
                  undone. Export first if you want a copy.
                </p>

                {!confirmingDelete ? (
                  <button
                    type='button'
                    onClick={() => setConfirmingDelete(true)}
                    className='mt-4 font-inter text-[13px] font-semibold text-terra-deep underline underline-offset-4 hover:text-terra'
                  >
                    Delete my account…
                  </button>
                ) : (
                  <div className='mt-4 rounded-xl border-[1.5px] border-dashed border-terra bg-terra-pale p-5'>
                    <label
                      htmlFor='confirm-delete'
                      className='mb-2 block font-inter text-[13px] text-terra-deep'
                    >
                      Type <span className='font-bold'>delete</span> to confirm.
                    </label>
                    <div className='flex flex-wrap items-center gap-2.5'>
                      <input
                        id='confirm-delete'
                        type='text'
                        value={deleteText}
                        onChange={(e) => setDeleteText(e.target.value)}
                        className='w-40 rounded-[9px] border-[1.5px] border-line-strong bg-white px-3 py-2 font-inter text-[14px] text-ink outline-none focus:border-terra'
                      />
                      <button
                        type='button'
                        disabled={deleteText.trim().toLowerCase() !== "delete"}
                        onClick={onDeleteAccount}
                        className='rounded-[9px] bg-terra-deep px-4 py-2 font-inter text-[13px] font-semibold text-light transition-colors hover:bg-ink disabled:cursor-default disabled:bg-line-strong disabled:text-ink-faint'
                      >
                        Delete forever
                      </button>
                      <button
                        type='button'
                        onClick={() => {
                          setConfirmingDelete(false)
                          setDeleteText("")
                        }}
                        className='px-2 py-2 font-inter text-[13px] font-semibold text-ink-soft hover:text-ink'
                      >
                        Keep my account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Section>

            <p className='flex items-center gap-1.5 px-1 font-inter text-[12.5px] text-ink-faint'>
              <Check size={13} />
              Cooking and clipping preferences save as you change them.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
