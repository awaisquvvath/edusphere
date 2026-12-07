
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Clock,
  CheckCircle,
  PlayCircle,
  BookOpen,
  ArrowRight,
  GraduationCap,
  ArrowLeft,
  ShieldCheck,
  Globe,
  Tag,
  TicketPercent,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  LockKeyhole,
  BadgeCheck,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function CourseDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [couponSuccess, setCouponSuccess] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadCourse() {
      setLoading(true)
      setError('')
      setCourse(null)

      const { data, error } = await supabase
        .from('courses')
        .select('id, title, category, instructor, duration, price, is_free, description')
        .eq('id', id)
        .eq('is_published', true)
        .maybeSingle()

      if (!mounted) return

      if (error) {
        console.error('Course details error:', error)
        setError('Unable to load course details. Please try again.')
      } else if (!data) {
        setError('Course not found or currently unavailable.')
      } else {
        setCourse(data)
      }

      setLoading(false)
    }

    loadCourse()

    return () => {
      mounted = false
    }
  }, [id])

  const isFree = course?.is_free || Number(course?.price) === 0
  const originalPrice = Number(course?.price || 0)

  const finalPrice = appliedCoupon
    ? Number(appliedCoupon.final_amount)
    : originalPrice

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(price) || 0)
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code.')
      return
    }

    if (!course || isFree || couponLoading) return

    setCouponLoading(true)
    setCouponError('')
    setCouponSuccess('')
    setAppliedCoupon(null)

    const { data, error } = await supabase.rpc('validate_coupon', {
      p_code: couponCode.trim(),
      p_course_id: course.id,
      p_order_amount: originalPrice,
    })

    setCouponLoading(false)

    if (error) {
      console.error('Coupon validation error:', error)
      setCouponError('Unable to validate coupon. Please try again.')
      return
    }

    if (!data?.success) {
      setCouponError(data?.message || 'Invalid coupon code.')
      return
    }

    setAppliedCoupon(data)
    setCouponCode(data.code || couponCode.trim())
    setCouponSuccess('Coupon applied successfully!')
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponError('')
    setCouponSuccess('')
  }

  const handleEnrollment = () => {
    if (!course) return

    const params = new URLSearchParams()
    params.set('course', course.id)

    if (appliedCoupon) {
      params.set('coupon', appliedCoupon.code)
    }

    navigate(`/checkout?${params.toString()}`)
  }

  if (loading) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50/60 px-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <Loader2 size={30} className="animate-spin text-indigo-600" />
        </div>

        <p className="mt-5 text-sm font-semibold text-indigo-950">
          Loading course details...
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Please wait a moment.
        </p>
      </main>
    )
  }

  if (error || !course) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50/60 px-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-500">
          <BookOpen size={38} />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-indigo-950 sm:text-3xl">
          Course Not Found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
          {error || 'The course you are looking for does not exist.'}
        </p>

        <Link
          to="/courses"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-800"
        >
          <ArrowLeft size={17} />
          Browse Courses
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50/60">
      {/* COURSE HERO */}
      <section className="relative overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-violet-100/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
          <Link
            to="/courses"
            className="mb-9 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            <ArrowLeft size={16} />
            Back to Courses
          </Link>

          <div className="grid items-center gap-10 lg:grid-cols-[1.4fr_0.8fr] lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
                <Sparkles size={14} />
                {course.category || 'General Course'}
              </div>

              <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-indigo-950 sm:text-4xl lg:text-5xl">
                {course.title}
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                {course.description ||
                  'Explore this course and start learning new skills with EduSphere.'}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <div className="flex items-center gap-3 rounded-xl border border-white bg-white/80 px-4 py-3 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <GraduationCap size={21} />
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-slate-400">
                      Instructor
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-indigo-950">
                      {course.instructor || 'EduSphere'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white bg-white/80 px-4 py-3 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <Clock size={20} />
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-slate-400">
                      Duration
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-indigo-950">
                      {course.duration || 'Self-paced'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* HERO VISUAL */}
            <div className="relative mx-auto flex min-h-[250px] w-full max-w-md items-center justify-center overflow-hidden rounded-3xl border border-indigo-100 bg-white/70 p-8 shadow-xl shadow-indigo-100/50 sm:min-h-[320px]">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-100/70 blur-2xl" />
              <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-violet-100/70 blur-2xl" />

              <div className="relative flex h-32 w-32 items-center justify-center rounded-[2rem] bg-gradient-to-br from-indigo-600 to-indigo-800 shadow-2xl shadow-indigo-300 sm:h-40 sm:w-40">
                <GraduationCap
                  size={78}
                  strokeWidth={1.5}
                  className="text-white sm:h-24 sm:w-24"
                />
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-center gap-2 rounded-xl border border-white bg-white/90 px-4 py-3 text-xs font-bold text-indigo-700 shadow-sm">
                <BadgeCheck size={16} />
                Start Learning with EduSphere
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="mx-auto grid max-w-7xl items-start gap-9 px-5 py-10 sm:px-6 sm:py-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        {/* LEFT CONTENT */}
        <div className="space-y-8">
          {/* ABOUT */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <BookOpen size={21} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Course Overview
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-indigo-950 sm:text-2xl">
                  About This Course
                </h2>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <p className="whitespace-pre-line text-sm leading-8 text-slate-600 sm:text-base">
                {course.description ||
                  'Course description will be available soon.'}
              </p>
            </div>
          </div>

          {/* COURSE INFORMATION */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                <GraduationCap size={22} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Course Details
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-indigo-950 sm:text-2xl">
                  Course Information
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-2">
              {[
                {
                  icon: Clock,
                  label: 'Duration',
                  value: course.duration || 'Self-paced',
                },
                {
                  icon: Tag,
                  label: 'Category',
                  value: course.category || 'General',
                },
                {
                  icon: GraduationCap,
                  label: 'Instructor',
                  value: course.instructor || 'EduSphere',
                },
                {
                  icon: Globe,
                  label: 'Language',
                  value: 'English',
                },
              ].map((item) => {
                const Icon = item.icon

                return (
                  <div
                    key={item.label}
                    className="flex min-w-0 items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-indigo-100 hover:bg-indigo-50/40"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">
                        {item.label}
                      </p>

                      <p className="mt-1 truncate text-sm font-bold text-indigo-950">
                        {item.value}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* BENEFITS */}
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-indigo-950">
              Your Learning Experience
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Everything you need to get started with your learning journey.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                {
                  icon: CheckCircle2,
                  title: 'Structured Learning',
                  description: 'Learn through organized course materials.',
                },
                {
                  icon: BookOpen,
                  title: 'Learning Materials',
                  description: 'Access the available course content.',
                },
                {
                  icon: Clock,
                  title: 'Flexible Learning',
                  description: 'Learn at your own pace.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Secure Enrollment',
                  description: 'Manage your enrollment through EduSphere.',
                },
              ].map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.title} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <Icon size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-indigo-950">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* RIGHT ENROLLMENT CARD */}
        <aside className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-indigo-100/40">
            {/* CARD HEADER */}
            <div className="bg-gradient-to-br from-indigo-700 to-indigo-950 px-6 py-6 text-white">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-200">
                <Sparkles size={15} />
                Start Your Journey
              </div>

              <h2 className="mt-3 text-2xl font-extrabold">
                Enroll in This Course
              </h2>

              <p className="mt-2 text-sm leading-6 text-indigo-100">
                Take the next step towards your learning goals.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              {/* PRICE */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Course Price
                </p>

                {isFree ? (
                  <div className="mt-2 flex items-center gap-3">
                    <h3 className="text-4xl font-extrabold text-emerald-600">
                      FREE
                    </h3>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      Free Access
                    </span>
                  </div>
                ) : (
                  <div className="mt-2">
                    <h3 className="text-4xl font-extrabold tracking-tight text-indigo-950">
                      {formatPrice(finalPrice)}
                    </h3>

                    {appliedCoupon && (
                      <p className="mt-2 text-sm text-slate-400 line-through">
                        {formatPrice(originalPrice)}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* COUPON SECTION */}
              {!isFree && (
                <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <TicketPercent size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-indigo-950">
                        Have a coupon?
                      </h3>

                      <p className="text-[11px] text-slate-400">
                        Apply your discount code
                      </p>
                    </div>
                  </div>

                  {!appliedCoupon ? (
                    <>
                      <div className="mt-4 flex gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase())
                            setCouponError('')
                            setCouponSuccess('')
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleApplyCoupon()
                          }}
                          placeholder="Enter coupon code"
                          aria-label="Coupon code"
                          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold uppercase text-slate-700 outline-none transition placeholder:normal-case placeholder:font-normal focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />

                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={couponLoading || !couponCode.trim()}
                          className="flex min-w-20 items-center justify-center rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {couponLoading ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            'Apply'
                          )}
                        </button>
                      </div>

                      {couponError && (
                        <p className="mt-3 flex items-start gap-2 text-xs font-medium leading-5 text-red-600">
                          <AlertCircle size={15} className="mt-0.5 shrink-0" />
                          {couponError}
                        </p>
                      )}
                    </>
                  ) : (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="flex items-center gap-2 text-sm font-extrabold text-emerald-700">
                            <CheckCircle2 size={17} />
                            {appliedCoupon.code}
                          </p>

                          <p className="mt-1 text-xs text-emerald-700">
                            {couponSuccess}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          aria-label="Remove coupon"
                          className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-red-600"
                        >
                          <X size={17} />
                        </button>
                      </div>

                      <p className="mt-3 text-sm font-bold text-emerald-700">
                        You save {formatPrice(appliedCoupon.discount_amount)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* PRICE SUMMARY */}
              {appliedCoupon && (
                <div className="mt-5 space-y-3 rounded-xl border border-slate-100 p-4 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>Original price</span>
                    <span>{formatPrice(originalPrice)}</span>
                  </div>

                  <div className="flex justify-between font-semibold text-emerald-600">
                    <span>Coupon discount</span>
                    <span>
                      - {formatPrice(appliedCoupon.discount_amount)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t border-slate-100 pt-3 font-extrabold text-indigo-950">
                    <span>Final price</span>
                    <span>{formatPrice(finalPrice)}</span>
                  </div>
                </div>
              )}

              {/* ENROLL BUTTON */}
              <button
                onClick={handleEnrollment}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-800 hover:shadow-xl"
              >
                {isFree ? 'Enroll for Free' : 'Enroll Now'}
                <ArrowRight size={19} />
              </button>

              {/* TRUST INFORMATION */}
              <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <CheckCircle size={17} className="shrink-0 text-emerald-600" />
                  Full course access
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <BookOpen size={17} className="shrink-0 text-indigo-600" />
                  Course learning materials
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <ShieldCheck size={17} className="shrink-0 text-indigo-600" />
                  Secure enrollment
                </div>

                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <LockKeyhole size={17} className="shrink-0 text-indigo-600" />
                  Secure account access
                </div>
              </div>

              <p className="mt-6 text-center text-xs leading-6 text-slate-400">
                By enrolling, you agree to our Terms and Conditions.
              </p>
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default CourseDetails
