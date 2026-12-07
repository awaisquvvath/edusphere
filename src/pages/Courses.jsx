
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  Code,
  Palette,
  Briefcase,
  Languages,
  ArrowRight,
  BookOpen,
  X,
  Clock3,
  GraduationCap,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Loader2,
  SearchX,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function getCategoryIcon(category = '') {
  const value = category.toLowerCase()

  if (value.includes('development') || value.includes('programming')) return Code
  if (value.includes('design')) return Palette
  if (value.includes('business')) return Briefcase
  if (value.includes('language')) return Languages

  return BookOpen
}

function getCategoryColor(category = '') {
  const value = category.toLowerCase()

  if (value.includes('development') || value.includes('programming')) {
    return 'bg-indigo-50 text-indigo-700'
  }

  if (value.includes('design')) {
    return 'bg-purple-50 text-purple-700'
  }

  if (value.includes('business')) {
    return 'bg-amber-50 text-amber-700'
  }

  if (value.includes('language')) {
    return 'bg-emerald-50 text-emerald-700'
  }

  return 'bg-indigo-50 text-indigo-700'
}

function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [coursesError, setCoursesError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [sort, setSort] = useState('latest')
  const [mobileFilters, setMobileFilters] = useState(false)

  const loadCourses = useCallback(async () => {
    setLoading(true)
    setCoursesError('')

    const { data, error } = await supabase
      .from('courses')
      .select('id, title, category, instructor, duration, price, is_free, description, created_at')
      .eq('is_published', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Courses loading error:', error)
      setCoursesError('Unable to load courses. Please try again.')
      setCourses([])
    } else {
      setCourses(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    loadCourses()
  }, [loadCourses])

  useEffect(() => {
    if (!mobileFilters) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileFilters(false)
    }

    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [mobileFilters])

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        courses
          .map((course) => course.category?.trim())
          .filter(Boolean)
      ),
    ]

    return uniqueCategories.sort((a, b) => a.localeCompare(b))
  }, [courses])

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(price) || 0)
  }

  const filteredCourses = useMemo(() => {
    let result = courses.filter((course) => {
      const searchText = search.trim().toLowerCase()

      const matchesSearch =
        !searchText ||
        (course.title || '').toLowerCase().includes(searchText) ||
        (course.instructor || '').toLowerCase().includes(searchText) ||
        (course.category || '').toLowerCase().includes(searchText) ||
        (course.description || '').toLowerCase().includes(searchText)

      const matchesCategory =
        category === 'All Categories' ||
        (course.category || '').toLowerCase() === category.toLowerCase()

      return matchesSearch && matchesCategory
    })

    if (sort === 'price-low') {
      result = [...result].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      )
    } else if (sort === 'price-high') {
      result = [...result].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      )
    } else if (sort === 'name') {
      result = [...result].sort((a, b) =>
        (a.title || '').localeCompare(b.title || '')
      )
    } else {
      result = [...result].sort(
        (a, b) =>
          new Date(b.created_at || 0) - new Date(a.created_at || 0)
      )
    }

    return result
  }, [courses, search, category, sort])

  const resetFilters = () => {
    setSearch('')
    setCategory('All Categories')
    setSort('latest')
  }

  const activeFilters =
    search.trim() !== '' ||
    category !== 'All Categories' ||
    sort !== 'latest'

  const FilterContent = () => (
    <div className="space-y-7">
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-indigo-950">
            Categories
          </h3>

          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
            {categories.length}
          </span>
        </div>

        <div className="space-y-1.5">
          <label className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
            category === 'All Categories'
              ? 'bg-indigo-50 font-bold text-indigo-700'
              : 'text-slate-600 hover:bg-slate-50'
          }`}>
            <span className="flex items-center gap-3">
              <BookOpen size={17} />
              All Categories
            </span>

            <input
              type="radio"
              name="course-category"
              checked={category === 'All Categories'}
              onChange={() => setCategory('All Categories')}
              className="h-4 w-4 accent-indigo-700"
            />
          </label>

          {categories.map((item) => {
            const Icon = getCategoryIcon(item)

            return (
              <label
                key={item}
                className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                  category === item
                    ? 'bg-indigo-50 font-bold text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon size={17} className="shrink-0" />
                  <span className="truncate">{item}</span>
                </span>

                <input
                  type="radio"
                  name="course-category"
                  checked={category === item}
                  onChange={() => setCategory(item)}
                  className="h-4 w-4 accent-indigo-700"
                />
              </label>
            )
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-5">
        <button
          onClick={resetFilters}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 py-3 text-sm font-bold text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-50"
        >
          <RotateCcw size={16} />
          Reset Filters
        </button>
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-slate-50/60">
      {/* PAGE HERO */}
      <section className="relative overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-indigo-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-violet-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
              <Sparkles size={15} />
              Our Learning Library
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-indigo-950 sm:text-5xl lg:text-6xl">
              Explore Courses.
              <span className="block text-indigo-600">
                Discover Your Potential.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              Discover expert-led courses, develop practical skills, and
              take the next step towards your learning goals with EduSphere.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
              <span className="flex items-center gap-2">
                <BookOpen size={18} className="text-indigo-600" />
                {courses.length} Published Courses
              </span>

              <span className="flex items-center gap-2">
                <GraduationCap size={19} className="text-indigo-600" />
                Learn at Your Pace
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* COURSE CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
        {/* SEARCH AND SORT */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-xl">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                placeholder="Search courses, instructors or topics..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setMobileFilters(true)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100 lg:hidden"
              >
                <SlidersHorizontal size={17} />
                Filters
                {category !== 'All Categories' && (
                  <span className="h-2 w-2 rounded-full bg-indigo-600" />
                )}
              </button>

              <div className="relative min-w-0 flex-1 sm:flex-none">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full min-w-0 appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 sm:min-w-48"
                >
                  <option value="latest">Recently Added</option>
                  <option value="name">Name: A to Z</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>
            </div>
          </div>

          {activeFilters && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500">
                Filters are active
              </p>

              <button
                onClick={resetFilters}
                className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:text-indigo-900"
              >
                <X size={14} />
                Clear all
              </button>
            </div>
          )}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* DESKTOP FILTERS */}
          <aside className="sticky top-24 hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:block">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <SlidersHorizontal size={19} />
              </div>

              <div>
                <h2 className="font-extrabold text-indigo-950">
                  Filters
                </h2>
                <p className="text-xs text-slate-400">
                  Refine your learning
                </p>
              </div>
            </div>

            <FilterContent />
          </aside>

          {/* MOBILE FILTER DRAWER */}
          {mobileFilters && (
            <div
              className="fixed inset-0 z-[100] bg-slate-950/50 backdrop-blur-sm lg:hidden"
              onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                  setMobileFilters(false)
                }
              }}
            >
              <div className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 p-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-indigo-950">
                      Course Filters
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Choose a category
                    </p>
                  </div>

                  <button
                    onClick={() => setMobileFilters(false)}
                    aria-label="Close filters"
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  <FilterContent />
                </div>

                <div className="border-t border-slate-100 p-5">
                  <button
                    onClick={() => setMobileFilters(false)}
                    className="w-full rounded-xl bg-indigo-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-800"
                  >
                    Show {filteredCourses.length} Courses
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* COURSE RESULTS */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-indigo-950">
                  Available Courses
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Showing{' '}
                  <span className="font-bold text-indigo-700">
                    {filteredCourses.length}
                  </span>{' '}
                  of {courses.length} courses
                </p>
              </div>

              <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                Prices in INR
              </span>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
                <Loader2 size={34} className="animate-spin text-indigo-600" />
                <p className="mt-4 text-sm font-medium text-slate-500">
                  Loading courses...
                </p>
              </div>
            ) : coursesError ? (
              /* ERROR */
              <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <SearchX size={27} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Something went wrong
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {coursesError}
                </p>

                <button
                  onClick={loadCourses}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-800"
                >
                  <RotateCcw size={16} />
                  Try Again
                </button>
              </div>
            ) : filteredCourses.length === 0 ? (
              /* EMPTY STATE */
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-400">
                  <SearchX size={31} />
                </div>

                <h3 className="mt-5 text-xl font-extrabold text-indigo-950">
                  No courses found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  We couldn't find any courses matching your search.
                  Try another keyword or clear your filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-800"
                >
                  <RotateCcw size={16} />
                  Clear Filters
                </button>
              </div>
            ) : (
              /* COURSE GRID */
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => {
                  const Icon = getCategoryIcon(course.category)
                  const color = getCategoryColor(course.category)

                  const isFree =
                    course.is_free || Number(course.price) === 0

                  return (
                    <article
                      key={course.id}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/70"
                    >
                      {/* COURSE VISUAL */}
                      <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-violet-50">
                        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-indigo-100/60 blur-2xl transition duration-500 group-hover:scale-150" />

                        <div className={`relative flex h-24 w-24 items-center justify-center rounded-3xl shadow-sm transition duration-300 group-hover:scale-110 ${color}`}>
                          <Icon size={48} strokeWidth={1.5} />
                        </div>

                        <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[11px] font-bold text-indigo-700 shadow-sm">
                          {course.category || 'General'}
                        </span>

                        <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-[11px] font-extrabold ${
                          isFree
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-white text-slate-600'
                        }`}>
                          {isFree ? 'FREE' : 'PAID'}
                        </span>
                      </div>

                      {/* COURSE DETAILS */}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="line-clamp-2 min-h-14 text-lg font-extrabold leading-7 text-indigo-950 transition group-hover:text-indigo-700">
                          {course.title}
                        </h3>

                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                          <GraduationCap size={16} className="shrink-0 text-indigo-500" />
                          <span className="truncate">
                            {course.instructor || 'EduSphere'}
                          </span>
                        </p>

                        <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                          {course.description || 'Explore this course and start learning new skills.'}
                        </p>

                        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                          <Clock3 size={15} className="text-indigo-500" />
                          {course.duration || 'Self-paced'}
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                              Course Price
                            </p>

                            <p className={`mt-1 text-xl font-extrabold ${
                              isFree ? 'text-emerald-600' : 'text-indigo-700'
                            }`}>
                              {isFree ? 'FREE' : formatPrice(course.price)}
                            </p>
                          </div>

                          <Link
                            to={`/courses/${course.id}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-800 hover:shadow-md"
                          >
                            Explore
                            <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Courses
