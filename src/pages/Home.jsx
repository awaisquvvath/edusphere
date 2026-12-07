
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Users,
  Award,
  PlayCircle,
  Code,
  Briefcase,
  Palette,
  Languages,
  MonitorPlay,
  Clock3,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Globe2,
  Trophy,
  Target,
  BookMarked,
  Star,
  CheckCircle2,
  Loader2,
} from 'lucide-react'

import { supabase } from '../lib/supabaseClient'

const categoryIcons = {
  development: Code,
  programming: Code,
  business: Briefcase,
  design: Palette,
  language: Languages,
  languages: Languages,
}

const benefits = [
  {
    icon: MonitorPlay,
    title: 'Learn Anywhere',
    description: 'Access your lessons anytime, from any device.',
  },
  {
    icon: Users,
    title: 'Expert Instructors',
    description: 'Learn practical skills from your course instructors.',
  },
  {
    icon: Award,
    title: 'Earn Certificates',
    description: 'Showcase your learning achievements.',
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    description: 'Monitor your learning journey step by step.',
  },
]

const learningSteps = [
  {
    icon: BookOpen,
    title: 'Explore Courses',
    description: 'Find courses that match your interests.',
  },
  {
    icon: GraduationCap,
    title: 'Learn From Instructors',
    description: 'Study structured lessons at your own pace.',
  },
  {
    icon: Trophy,
    title: 'Earn Achievements',
    description: 'Complete learning activities and quizzes.',
  },
]

const formatPrice = (price, isFree) => {
  if (isFree || Number(price) <= 0) return 'Free'

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(price))
}

const getCategoryIcon = (category = '') => {
  const key = String(category).toLowerCase()

  const matchedKey = Object.keys(categoryIcons).find((item) =>
    key.includes(item)
  )

  return matchedKey ? categoryIcons[matchedKey] : BookOpen
}

function Home() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const fetchHomeCourses = async () => {
      setLoading(true)
      setError('')

      const { data, error } = await supabase
        .from('courses')
        .select(
          'id, title, category, instructor, duration, price, is_free, description, created_at'
        )
        .eq('is_published', true)
        .order('created_at', { ascending: false })

      if (!mounted) return

      if (error) {
        console.error('Home courses error:', error)
        setError('Courses could not be loaded. Please try again.')
        setCourses([])
      } else {
        setCourses(data || [])
      }

      setLoading(false)
    }

    fetchHomeCourses()

    return () => {
      mounted = false
    }
  }, [])

  const categories = Object.values(
    courses.reduce((result, course) => {
      const name = course.category?.trim()

      if (!name) return result

      if (!result[name]) {
        result[name] = {
          name,
          count: 0,
        }
      }

      result[name].count += 1
      return result
    }, {})
  )

  const featuredCourses = courses.slice(0, 3)
  const featuredCourse = courses[0]

  return (
    <main className="overflow-hidden bg-white text-slate-800">

      {/* HERO */}
      <section className="relative border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-indigo-50">
        <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">

          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 shadow-sm sm:text-sm">
              <Sparkles size={15} />
              Your Future Starts With Learning
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.12] tracking-tight text-indigo-950 sm:text-5xl lg:text-6xl">
              Learn Today.
              <span className="block text-indigo-600">
                Lead Tomorrow.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:mt-6 sm:text-base sm:leading-8">
              Build valuable skills, learn from experienced instructors, and
              unlock new opportunities with EduSphere. Your learning journey
              starts here.
            </p>

            <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-800 sm:px-6 sm:py-4"
              >
                Explore Courses
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-5 py-3.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50 sm:px-6 sm:py-4"
              >
                <PlayCircle size={18} />
                Discover More
              </Link>
            </div>

            {/* REAL COUNTS */}
            <div className="mt-9 grid max-w-md grid-cols-2 gap-5 border-t border-indigo-100 pt-6 sm:mt-11 sm:gap-8">
              <div>
                <h3 className="text-3xl font-black text-indigo-950">
                  {loading ? '...' : courses.length}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  Published Courses
                </p>
              </div>

              <div>
                <h3 className="text-3xl font-black text-indigo-950">
                  {loading ? '...' : categories.length}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  Learning Categories
                </p>
              </div>
            </div>
          </div>

          {/* HERO CARD */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-xl">
            <div className="absolute -right-4 top-8 h-24 w-24 rounded-full bg-indigo-200/50 blur-2xl" />
            <div className="absolute -bottom-4 left-0 h-24 w-24 rounded-full bg-indigo-200/50 blur-2xl" />

            <div className="relative rounded-[26px] border border-indigo-100 bg-white p-2.5 shadow-xl shadow-indigo-100 sm:rounded-[32px] sm:p-3">
              <div className="rounded-[20px] bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-950 p-5 text-white sm:rounded-[25px] sm:p-8">

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-indigo-200 sm:text-sm">
                      Welcome to EduSphere
                    </p>
                    <h3 className="mt-1.5 text-xl font-extrabold sm:text-2xl">
                      Keep Growing!
                    </h3>
                  </div>

                  <div className="rounded-xl bg-white/15 p-2.5 sm:rounded-2xl sm:p-3">
                    <GraduationCap size={27} />
                  </div>
                </div>

                <div className="mt-6 rounded-2xl bg-white p-4 text-slate-800 shadow-xl sm:mt-8 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 sm:text-xs">
                        Explore Learning
                      </p>
                      <h4 className="mt-1 text-lg font-extrabold text-indigo-950 sm:text-xl">
                        Featured Course
                      </h4>
                    </div>

                    <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700">
                      <BookOpen size={23} />
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex min-h-36 items-center justify-center">
                      <Loader2 className="animate-spin text-indigo-600" size={28} />
                    </div>
                  ) : error ? (
                    <div className="mt-5 rounded-xl bg-red-50 p-4 text-center">
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  ) : featuredCourse ? (
                    <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 sm:p-5">
                      <span className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-bold text-indigo-700">
                        {featuredCourse.category || 'Course'}
                      </span>

                      <h4 className="mt-3 text-lg font-extrabold leading-6 text-indigo-950 sm:text-xl">
                        {featuredCourse.title}
                      </h4>

                      {featuredCourse.instructor && (
                        <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                          Instructor: {featuredCourse.instructor}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-100 pt-4">
                        <div>
                          <p className="text-[10px] text-slate-500 sm:text-xs">
                            Course Price
                          </p>
                          <p className="mt-1 text-lg font-black text-indigo-700 sm:text-xl">
                            {formatPrice(featuredCourse.price, featuredCourse.is_free)}
                          </p>
                        </div>

                        <Link
                          to={`/courses/${featuredCourse.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-800 sm:px-4 sm:text-sm"
                        >
                          View Course
                          <ArrowRight size={15} />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl bg-indigo-50 p-5 text-center">
                      <BookOpen className="mx-auto text-indigo-500" size={30} />
                      <p className="mt-2 font-bold text-indigo-950">
                        Courses Coming Soon
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        New courses will appear here.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <ShieldCheck size={17} className="text-indigo-200" />
                  <span className="text-[11px] font-semibold text-indigo-100 sm:text-xs">
                    Quality Learning Experience
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-indigo-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-6 px-5 py-7 sm:px-6 sm:py-9 lg:grid-cols-4">
          {[
            {
              icon: ShieldCheck,
              title: 'Quality Education',
              text: 'Learn with confidence',
            },
            {
              icon: Users,
              title: 'Expert Instructors',
              text: 'Guidance from educators',
            },
            {
              icon: Clock3,
              title: 'Flexible Learning',
              text: 'Learn at your own pace',
            },
            {
              icon: Globe2,
              title: 'Learn Anywhere',
              text: 'Access on any device',
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="shrink-0 rounded-xl bg-indigo-50 p-2.5 text-indigo-700 sm:p-3">
                  <Icon size={21} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-indigo-950 sm:text-sm">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                    {item.text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 sm:text-xs">
              Explore Subjects
            </p>
            <h2 className="text-2xl font-black tracking-tight text-indigo-950 sm:text-4xl">
              Learn What You Love
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:mt-3 sm:text-base sm:leading-7">
              Explore available categories and find courses that match your goals.
            </p>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 transition hover:gap-2.5 sm:text-sm"
          >
            View All Courses
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-indigo-600" size={30} />
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.name)

              return (
                <Link
                  to="/courses"
                  key={category.name}
                  className="group rounded-2xl border border-indigo-100 bg-white p-4 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100 sm:rounded-3xl sm:p-6"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-700 transition group-hover:bg-indigo-700 group-hover:text-white sm:mb-6 sm:rounded-2xl sm:p-4">
                    <Icon size={23} />
                  </div>

                  <h3 className="break-words text-sm font-extrabold text-indigo-950 sm:text-lg">
                    {category.name}
                  </h3>

                  <p className="mt-1.5 text-[11px] text-slate-500 sm:text-sm">
                    {category.count} {category.count === 1 ? 'Course' : 'Courses'}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-indigo-50 pt-3 sm:mt-5 sm:pt-4">
                    <span className="text-[11px] font-bold text-indigo-700 sm:text-xs">
                      Explore
                    </span>
                    <ArrowRight
                      size={16}
                      className="text-indigo-600 transition group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 px-5 py-10 text-center">
            <BookOpen className="mx-auto text-indigo-500" size={32} />
            <h3 className="mt-3 font-bold text-indigo-950">
              No Categories Available
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Published course categories will appear here.
            </p>
          </div>
        )}
      </section>

      {/* FEATURED COURSES */}
      <section className="border-y border-indigo-100 bg-indigo-50/40 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 sm:text-xs">
                Our Courses
              </p>
              <h2 className="text-2xl font-black tracking-tight text-indigo-950 sm:text-4xl">
                Start Learning Today
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:mt-3 sm:text-base sm:leading-7">
                Discover available courses and develop practical skills.
              </p>
            </div>

            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 transition hover:gap-2.5 sm:text-sm"
            >
              Browse All
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-white px-5 py-10 text-center">
              <p className="text-sm font-semibold text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-800"
              >
                Reload Page
              </button>
            </div>
          ) : featuredCourses.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {featuredCourses.map((course) => {
                const Icon = getCategoryIcon(course.category)

                return (
                  <article
                    key={course.id}
                    className="group overflow-hidden rounded-2xl border border-indigo-100 bg-white transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100 sm:rounded-3xl"
                  >
                    {/* CARD IMAGE AREA */}
                    <div className="relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-700 to-indigo-950 sm:h-40">
                      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-white/20 sm:h-40 sm:w-40" />
                      <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full border border-white/20" />

                      <div className="relative rounded-2xl border border-white/20 bg-white/10 p-4 text-white transition group-hover:scale-105 sm:p-5">
                        <Icon size={43} strokeWidth={1.5} />
                      </div>

                      <span className="absolute left-3 top-3 max-w-[65%] truncate rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-indigo-800 sm:left-4 sm:top-4 sm:px-3 sm:text-xs">
                        {course.category || 'Course'}
                      </span>

                      {(course.is_free || Number(course.price) === 0) && (
                        <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-indigo-700 sm:right-4 sm:top-4 sm:px-3 sm:text-xs">
                          Free
                        </span>
                      )}
                    </div>

                    {/* CARD CONTENT */}
                    <div className="p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-medium text-slate-500 sm:text-xs">
                        {course.duration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 size={13} />
                            {course.duration}
                          </span>
                        )}

                        {course.instructor && (
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap size={14} />
                            {course.instructor}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 min-h-11 text-base font-extrabold leading-6 text-indigo-950 transition group-hover:text-indigo-700 sm:mt-4 sm:min-h-14 sm:text-lg sm:leading-7">
                        {course.title}
                      </h3>

                      {course.description && (
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500 sm:text-sm">
                          {course.description}
                        </p>
                      )}

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-indigo-100 pt-3 sm:mt-5 sm:pt-4">
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400 sm:text-xs">
                            Course Price
                          </p>
                          <p className="mt-0.5 text-lg font-black text-indigo-700 sm:text-xl">
                            {formatPrice(course.price, course.is_free)}
                          </p>
                        </div>

                        <Link
                          to={`/courses/${course.id}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-700 px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-indigo-800 sm:px-4 sm:text-xs"
                        >
                          View Course
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-indigo-100 bg-white px-5 py-12 text-center">
              <BookOpen className="mx-auto text-indigo-500" size={35} />
              <h3 className="mt-3 text-lg font-extrabold text-indigo-950">
                No Published Courses Yet
              </h3>
              <p className="mt-2 text-xs text-slate-500 sm:text-sm">
                New courses will appear here when they are published.
              </p>
            </div>
          )}

          <div className="mt-8 text-center sm:mt-10">
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-800 sm:px-8 sm:py-4"
            >
              Explore All Courses
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE EDUSPHERE */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600 sm:text-xs">
            Why Choose EduSphere
          </p>

          <h2 className="max-w-xl text-2xl font-black leading-tight tracking-tight text-indigo-950 sm:text-4xl">
            Everything You Need to Build a Better Future
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:mt-5 sm:text-base sm:leading-8">
            We believe education should be accessible, flexible, and
            meaningful. EduSphere gives you the tools and learning
            experience to move forward with confidence.
          </p>

          <div className="mt-7 grid gap-5 sm:mt-9 sm:grid-cols-2 sm:gap-7">
            {benefits.map((benefit) => {
              const Icon = benefit.icon

              return (
                <div key={benefit.title} className="flex gap-3">
                  <div className="h-fit shrink-0 rounded-xl bg-indigo-50 p-2.5 text-indigo-700 sm:p-3">
                    <Icon size={21} />
                  </div>

                  <div>
                    <h3 className="text-sm font-extrabold text-indigo-950">
                      {benefit.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 transition hover:gap-3 sm:mt-9"
          >
            Learn More About Us
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* LEARNING CARD */}
        <div className="relative rounded-[25px] bg-gradient-to-br from-indigo-700 via-indigo-800 to-indigo-950 p-3 shadow-xl shadow-indigo-200 sm:rounded-[32px] sm:p-7">
          <div className="relative rounded-2xl bg-white p-4 sm:rounded-3xl sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 sm:text-xs">
                  EduSphere Learning
                </p>
                <h3 className="mt-1.5 text-xl font-black text-indigo-950 sm:text-2xl">
                  Learn With Purpose
                </h3>
              </div>

              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700 sm:p-3">
                <Target size={25} />
              </div>
            </div>

            <p className="mt-3 text-xs leading-6 text-slate-500 sm:text-sm">
              Every lesson brings you one step closer to your goals.
              Choose a course and begin your learning journey.
            </p>

            <div className="mt-5 space-y-3 sm:mt-7 sm:space-y-4">
              {learningSteps.map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 rounded-xl border border-indigo-100 p-3 transition hover:bg-indigo-50/70 sm:gap-4 sm:rounded-2xl sm:p-4"
                  >
                    <div className="shrink-0 rounded-xl bg-indigo-50 p-2.5 text-indigo-700">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-indigo-950 sm:text-sm">
                        {item.title}
                      </h4>
                      <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs">
                        {item.description}
                      </p>
                    </div>

                    <CheckCircle2 size={17} className="ml-auto shrink-0 text-indigo-500" />
                  </div>
                )
              })}
            </div>

            <Link
              to="/courses"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-800 sm:mt-7 sm:py-4"
            >
              Start Exploring
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="relative mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-indigo-100 sm:mt-5 sm:text-sm">
            <Star size={15} />
            Small steps. Big achievements.
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-14 sm:px-6 sm:pb-20">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[25px] bg-gradient-to-r from-indigo-700 via-indigo-800 to-indigo-950 px-5 py-12 text-center shadow-xl shadow-indigo-200 sm:rounded-[32px] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full border border-white/10 sm:h-64 sm:w-64" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />

          <div className="relative mx-auto max-w-3xl">
            <div className="mx-auto mb-5 inline-flex rounded-xl bg-white/15 p-3 text-white sm:mb-6 sm:rounded-2xl sm:p-4">
              <BookMarked size={29} />
            </div>

            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-200 sm:mb-4 sm:text-xs">
              Your Journey Begins Here
            </p>

            <h2 className="text-2xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
              Ready to Take the Next Step?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-xs leading-6 text-indigo-100 sm:mt-5 sm:text-base sm:leading-8">
              Discover new skills, learn from instructors, and create
              opportunities for your future. Start your learning journey
              with EduSphere today.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-9 sm:gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-extrabold text-indigo-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50 sm:px-7 sm:py-4"
              >
                Get Started
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20 sm:px-7 sm:py-4"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        </div>
      </section>

    </main>
  )
}

export default Home
