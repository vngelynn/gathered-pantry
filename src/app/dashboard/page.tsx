"use client"

import { useMemo } from "react"
import {
  BookOpen,
  ChefHat,
  Heart,
  Clock3,
  ChevronRight,
  Search,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import Link from "next/link"

type StatCardProps = {
  label: string
  value: number
  icon: LucideIcon
}

const STATS = [
  { label: "Recipes saved", value: 24, icon: BookOpen, href: "/recipes" },
  {
    label: "Recently added",
    value: 3,
    icon: Clock3,
    href: "/recipes?sort=recent",
  },
  { label: "Favorites", value: 8, icon: Heart, href: "/favorites" },
]

// const RECENT = [
//   {
//     title: "Creamy Garlic Pasta",
//     source: "joshuacooks.com",
//     meta: "20 mins · Dinner",
//     fill: "#E4CFA6",
//   },
//   {
//     title: "Earl Grey Pie",
//     source: "joshuacooks.com",
//     meta: "45 mins · Dessert",
//     fill: "#D9C9A8",
//   },
//   {
//     title: "Miso Soup",
//     source: "umai-kitchen.jp",
//     meta: "15 mins · Soup",
//     fill: "#C9A57C",
//   },
//   {
//     title: "Belgian Waffles",
//     source: "umai-kitchen.jp",
//     meta: "30 mins · Breakfast",
//     fill: "#BFCB9E",
//   },
// ]

const FAVORITES = [
  {
    title: "Classic Chocolate Chip Cookies",
    meta: "Makes 12",
    fill: "#C9A57C",
  },
  { title: "Quinoa Avocado Salad", meta: "Serves 2", fill: "#BFCB9E" },
  { title: "Salt Bread", meta: "6 rolls", fill: "#D9C9A8" },
]

const CATEGORIES = ["Dinner", "Dessert", "Breakfast", "Soup", "Salad", "Baking"]

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function StatCard({ label, value, icon: Icon }: StatCardProps) {
  return (
    <div className='flex items-center gap-4 rounded-2xl px-6 py-5 flex-1 bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
      <div className='w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 bg-sage-pale'>
        <Icon size={19} className='text-sage-deep' />
      </div>
      <div>
        <div className='font-fraunces font-semibold text-[24px] leading-none'>
          {value}
        </div>
        <div className='text-[12.5px] mt-1 text-ink-soft font-inter'>
          {label}
        </div>
      </div>
    </div>
  )
}

// function RecipeCard({ title, source, meta, fill }) {
//   return (
//     <div
//       className='rounded-2xl overflow-hidden flex-shrink-0 cursor-pointer transition-transform hover:-translate-y-0.5'
//       style={{ background: COLORS.card, boxShadow: shadow, width: 200 }}
//     >
//       <svg width='200' height='110' viewBox='0 0 200 110'>
//         <rect width='200' height='110' fill={fill} />
//       </svg>
//       <div className='px-4 py-3.5'>
//         <h4
//           style={{
//             fontFamily: "Fraunces, serif",
//             fontWeight: 600,
//             fontSize: 15,
//             margin: "0 0 3px",
//           }}
//         >
//           {title}
//         </h4>
//         <p
//           className='text-[12px]'
//           style={{ color: COLORS.inkFaint, fontFamily: "Inter, sans-serif" }}
//         >
//           {source ? `${source} · ${meta}` : meta}
//         </p>
//       </div>
//     </div>
//   )
// }

export default function Dashboard() {
  const greeting = useMemo(getGreeting, [])

  return (
    <div className='bg-cream text-ink font-lora'>
      <div className='max-w-5xl mx-auto px-10 pb-24'>
        {/* greeting + quick clip */}
        <div className='flex flex-wrap items-center justify-between gap-6 mb-10'>
          <div>
            <h1 className='font-fraunces font-medium text-[34px] mb-1'>
              {greeting}
              <span className='text-terra-deep italic font-normal'>.</span>
            </h1>
            <p className='text-[15px] text-ink-soft'>
              Here's what's cooking in your gathered pantry.
            </p>
          </div>
        </div>

        {/* search */}
        <div className='flex items-center gap-3 rounded-full px-5 mb-10 bg-card border-[1.5px] border-line shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
          <Search size={16} className='text-ink-faint' />
          <input
            type='text'
            placeholder='Search your recipes…'
            className='flex-1 py-3.5 bg-transparent outline-none text-[14.5px] font-inter text-ink'
          />
        </div>

        {/* stats */}
        <div className='flex flex-wrap gap-4 mb-12'>
          {STATS.map(({ href, ...s }) => (
            <Link
              key={s.label}
              href={href}
              className='rounded-xl transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2'
            >
              <StatCard {...s} />
            </Link>
          ))}
        </div>

        {/* categories */}
        <div className='flex items-center gap-2.5 flex-wrap mb-12'>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className='text-[13px] font-medium rounded-full px-4 py-2 bg-sage-pale text-sage-deep font-inter'
            >
              {cat}
            </button>
          ))}
        </div>

        {/* recently added */}
        {/* <div className='mb-12'>
          <div className='flex items-center justify-between mb-5'>
            <h2
              style={{
                fontFamily: "Fraunces, serif",
                fontWeight: 600,
                fontSize: 21,
                margin: 0,
              }}
            >
              Recently added
            </h2>
            <a
              className='flex items-center gap-1 text-[13.5px] font-semibold cursor-pointer'
              style={{
                color: COLORS.terraDeep,
                fontFamily: "Inter, sans-serif",
              }}
            >
              View all <ChevronRight size={14} />
            </a>
          </div>
          <div className='flex gap-5 overflow-x-auto pb-2'>
            {RECENT.map((r) => (
              <RecipeCard key={r.title} {...r} />
            ))}
          </div>
        </div> */}

        {/* favorites + suggestion */}
        <div className='grid md:grid-cols-[1.3fr_1fr] gap-8'>
          <div>
            <div className='flex items-center justify-between mb-5'>
              <h2 className='font-fraunces font-semibold text-[21px] m-0'>
                Your favorites
              </h2>
              <a className='flex items-center gap-1 text-[13.5px] font-semibold cursor-pointer text-terra-deep font-inter'>
                View all <ChevronRight size={14} />
              </a>
            </div>
            <div className='flex flex-col gap-3'>
              {FAVORITES.map((f) => (
                <div
                  key={f.title}
                  className='flex items-center gap-4 rounded-2xl px-4 py-3 cursor-pointer bg-card shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'
                >
                  <svg
                    width='48'
                    height='48'
                    viewBox='0 0 48 48'
                    className='rounded-[10px] flex-shrink-0'
                  >
                    <rect width='48' height='48' rx='10' fill={f.fill} />
                  </svg>
                  <div className='flex-1 min-w-0'>
                    <h4 className='font-fraunces font-semibold text-[15px] mb-[2px]'>
                      {f.title}
                    </h4>
                    <p className='text-[12px] text-ink-faint font-inter'>
                      {f.meta}
                    </p>
                  </div>
                  <Heart
                    className='text-terra w-[17px] h-[17px]'
                    fill='currentColor'
                  />
                </div>
              ))}
            </div>
          </div>

          {/* suggestion card */}
          <div className='rounded-2xl p-7 text-center flex flex-col items-center justify-center bg-[linear-gradient(160deg,var(--color-sage-pale)_0%,var(--color-cream-deep)_100%)] shadow-[0_2px_0_rgba(59,46,34,0.05),0_10px_28px_rgba(59,46,34,0.09)]'>
            <ChefHat size={30} className='text-terra-deep' />
            <p className='text-[11.5px] font-bold uppercase my-2 text-terra-deep tracking-widest font-inter'>
              Haven't made in a while
            </p>
            <h3 className='font-fraunces italic font-medium text-[21px] mb-2'>
              Salt Bread
            </h3>
            <p className='text-[13.5px] mb-5 text-ink-soft font-inter'>
              Is it thyme to spice things up?
            </p>
            <button className='px-5 py-2.5 rounded-[9px] font-semibold text-[13.5px] bg-terra text-light font-inter'>
              View recipe
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
