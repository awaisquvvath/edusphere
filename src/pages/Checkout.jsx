
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import {
  TicketPercent,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ShieldCheck,
  GraduationCap,
  CreditCard,
  Lock,
  Clock,
  BookOpen,
  Loader2,
  Sparkles,
  Tag,
  X,
  AlertCircle,
  BadgeCheck,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const courseId = searchParams.get('course')
  const incomingCoupon = searchParams.get('coupon')

  const [course, setCourse] = useState(null)
  const [loadingCourse, setLoadingCourse] = useState(true)
  const [courseError, setCourseError] = useState('')

  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponMessage, setCouponMessage] = useState('')
  const [couponError, setCouponError] = useState(false)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponAutoAttempted, setCouponAutoAttempted] = useState(false)

  const [loading, setLoading] = useState(false)
  const [enrollmentError, setEnrollmentError] = useState('')

  useEffect(() => {
    let mounted = true

    async function loadCourse() {
      setLoadingCourse(true)
      setCourseError('')
      setCourse(null)

      if (!courseId) {
        setCourseError('No course was selected.')
        setLoadingCourse(false)
        return
      }

      const { data, error } = await supabase
        .from('courses')
        .select('id, title, category, instructor, duration, price, is_free, description')
        .eq('id', courseId)
        .eq('is_published', true)
        .maybeSingle()

      if (!mounted) return

      if (error) {
        console.error('Checkout course error:', error)
        setCourseError('Unable to load course. Please try again.')
      } else if (!data) {
        setCourseError('Course not found or currently unavailable.')
      } else {
        setCourse(data)
      }

      setLoadingCourse(false)
    }

    loadCourse()

    return () => {
      mounted = false
    }
  }, [courseId])

  const isFree = course?.is_free || Number(course?.price) === 0
  const price = Number(course?.price || 0)

  const formatPrice = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0)

  const discount = Number(appliedCoupon?.discount_amount || 0)

  const finalPrice = appliedCoupon
    ? Number(appliedCoupon.final_amount)
    : price

  const applyCoupon = useCallback(async (providedCode = couponCode) => {
    const code = providedCode.trim().toUpperCase()

    if (!code) {
      setAppliedCoupon(null)
      setCouponMessage('Please enter a coupon code.')
      setCouponError(true)
      return
    }

    if (!course || isFree || couponLoading) return

    setCouponLoading(true)
    setCouponMessage('')
    setCouponError(false)

    const { data, error } = await supabase.rpc('validate_coupon', {
      p_code: code,
      p_course_id: course.id,
      p_order_amount: price,
    })

    setCouponLoading(false)

    if (error) {
      console.error('Coupon validation error:', error)
      setAppliedCoupon(null)
      setCouponMessage('Unable to validate coupon. Please try again.')
      setCouponError(true)
      return
    }

    if (!data?.success) {
      setAppliedCoupon(null)
      setCouponMessage(data?.message || 'Invalid coupon code.')
      setCouponError(true)
      return
    }

    setAppliedCoupon(data)
    setCouponCode(data.code || code)
    setCouponMessage('Coupon applied successfully!')
    setCouponError(false)
  }, [course, isFree, price, couponCode, couponLoading])

  useEffect(() => {
    if (!course || isFree || !incomingCoupon || couponAutoAttempted) return

    setCouponCode(incomingCoupon.toUpperCase())
    setCouponAutoAttempted(true)
    applyCoupon(incomingCoupon)
  }, [course, incomingCoupon, isFree, couponAutoAttempted, applyCoupon])

  const removeCoupon = () => {
    setAppliedCoupon(null)
    setCouponCode('')
    setCouponMessage('')
    setCouponError(false)
  }

  const handleFreeEnrollment = async () => {
    if (!course || loading) return

    setLoading(true)
    setEnrollmentError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setEnrollmentError('Please login first to enroll in this course.')
        return
      }

      const { data: existing, error: checkError } = await supabase
        .from('enrollments')
        .select('id')
        .eq('user_id', user.id)
        .eq('course_id', course.id)
        .maybeSingle()

      if (checkError) throw checkError

      if (existing) {
        navigate('/dashboard')
        return
      }

      const { error: insertError } = await supabase
        .from('enrollments')
        .insert({
          user_id: user.id,
          course_id: course.id,
          title: course.title,
          category: course.category,
          instructor: course.instructor,
          duration: course.duration,
          progress: 0,
        })

      if (insertError) {
        if (insertError.code === '23505') {
          navigate('/dashboard')
          return
        }

        throw insertError
      }

      navigate('/dashboard')
    } catch (error) {
      console.error('Enrollment error:', error)
      setEnrollmentError(
        error.message || 'Unable to enroll. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = () => {
    alert(
      'Payment gateway is not connected yet. Payment integration will be added later.'
    )
  }

  if (loadingCourse) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50/60 px-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <Loader2 size={30} className="animate-spin text-indigo-600" />
        </div>

        <p className="mt-5 text-sm font-bold text-indigo-950">
          Preparing your checkout...
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Loading course information.
        </p>
      </main>
    )
  }

  if (courseError || !course) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50/60 px-5 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-500">
          <BookOpen size={38} />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-indigo-950 sm:text-3xl">
          Course Not Found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
          {courseError || 'The selected course could not be found.'}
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
      {/* PAGE HEADER */}
      <section className="border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
          <Link
            to={`/courses/${course.id}`}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            <ArrowLeft size={16} />
            Back to Course
          </Link>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
              <Lock size={14} />
              EduSphere Secure Enrollment
            </div>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-indigo-950 sm:text-5xl">
              {isFree ? 'Free Course Enrollment' : 'Complete Your Enrollment'}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              {isFree
                ? 'You are just one step away from starting your learning journey. Enroll for free and access your course.'
                : 'Review your course details, apply your coupon, and check your order summary.'}
            </p>
          </div>
        </div>
      </section>

      {/* CHECKOUT CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
          {/* LEFT COLUMN */}
          <div className="space-y-6">
            {/* COURSE CARD */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                  <GraduationCap size={23} />
                </div>

                <div>
                  <h2 className="font-extrabold text-indigo-950">
                    Course Information
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Review your selected course
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div className="flex h-28 w-full shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 sm:h-32 sm:w-36">
                    <GraduationCap
                      size={55}
                      strokeWidth={1.5}
                      className="text-indigo-600"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
                      {course.category || 'General'}
                    </span>

                    <h3 className="mt-3 text-lg font-extrabold leading-7 text-indigo-950 sm:text-xl">
                      {course.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      By {course.instructor || 'EduSphere'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-2">
                        <Clock size={15} className="text-indigo-600" />
                        {course.duration || 'Self-paced'}
                      </span>

                      <span className="flex items-center gap-2">
                        <BookOpen size={15} className="text-indigo-600" />
                        Course Access
                      </span>
                    </div>
                  </div>
                </div>

                {course.description && (
                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      About This Course
                    </p>

                    <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                      {course.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* FREE ENROLLMENT MESSAGE */}
            {isFree && (
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 sm:p-7">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
                  <CheckCircle size={30} />
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-indigo-950 sm:text-2xl">
                  This Course Is Completely Free!
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  No payment or coupon is required. Login to your student
                  account and enroll directly.
                </p>

                <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-100 bg-white/80 p-4">
                  <ShieldCheck size={20} className="shrink-0 text-emerald-600" />
                  <p className="text-xs font-semibold text-emerald-800">
                    Free enrollment requires a student account.
                  </p>
                </div>
              </div>
            )}

            {/* COUPON SECTION */}
            {!isFree && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                    <TicketPercent size={23} />
                  </div>

                  <div>
                    <h2 className="font-extrabold text-indigo-950">
                      Have a Coupon Code?
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Apply a valid coupon to save on your course.
                    </p>
                  </div>
                </div>

                {!appliedCoupon ? (
                  <div className="mt-5">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase())
                          setCouponMessage('')
                          setCouponError(false)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') applyCoupon()
                        }}
                        placeholder="Enter coupon code"
                        aria-label="Coupon code"
                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold uppercase text-slate-700 outline-none transition placeholder:normal-case placeholder:font-normal focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />

                      <button
                        type="button"
                        onClick={() => applyCoupon()}
                        disabled={couponLoading || !couponCode.trim()}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {couponLoading ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Checking...
                          </>
                        ) : (
                          <>
                            <Tag size={16} />
                            Apply Coupon
                          </>
                        )}
                      </button>
                    </div>

                    {couponMessage && (
                      <p className={`mt-3 flex items-start gap-2 text-xs font-medium leading-5 ${
                        couponError ? 'text-red-600' : 'text-emerald-600'
                      }`}>
                        {couponError ? (
                          <XCircle size={16} className="mt-0.5 shrink-0" />
                        ) : (
                          <CheckCircle size={16} className="mt-0.5 shrink-0" />
                        )}
                        {couponMessage}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                          <BadgeCheck size={22} />
                        </div>

                        <div>
                          <p className="font-extrabold text-emerald-800">
                            {appliedCoupon.code}
                          </p>

                          <p className="mt-1 text-xs text-emerald-700">
                            Coupon applied successfully!
                          </p>

                          <p className="mt-2 text-sm font-bold text-emerald-700">
                            You saved {formatPrice(discount)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={removeCoupon}
                        aria-label="Remove coupon"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-red-600"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ENROLLMENT ERROR */}
            {enrollmentError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />

                  <div>
                    <p className="text-sm font-bold text-red-800">
                      Enrollment Unsuccessful
                    </p>

                    <p className="mt-1 text-sm leading-6 text-red-700">
                      {enrollmentError}
                    </p>

                    {enrollmentError.toLowerCase().includes('login') && (
                      <Link
                        to="/login"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-indigo-700 underline"
                      >
                        Login to Your Account
                        <ArrowLeft size={14} className="rotate-180" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT ORDER SUMMARY */}
          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-indigo-100/40">
              <div className="bg-gradient-to-br from-indigo-700 to-indigo-950 px-6 py-6 text-white">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-200">
                  <Sparkles size={15} />
                  {isFree ? 'Enrollment Details' : 'Your Order'}
                </div>

                <h2 className="mt-3 text-2xl font-extrabold">
                  {isFree ? 'Enrollment Summary' : 'Order Summary'}
                </h2>

                <p className="mt-2 text-sm text-indigo-100">
                  Review your final enrollment details.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                {/* COURSE SUMMARY */}
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                      <GraduationCap size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="line-clamp-2 text-sm font-extrabold leading-6 text-indigo-950">
                        {course.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {course.instructor || 'EduSphere'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-indigo-700">
                      {course.category || 'General'}
                    </span>

                    <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600">
                      {course.duration || 'Self-paced'}
                    </span>
                  </div>
                </div>

                {/* PRICE BREAKDOWN */}
                <div className="mt-6 space-y-4 border-b border-slate-100 pb-6">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">Course Price</span>

                    <span className="font-semibold text-slate-800">
                      {isFree ? 'FREE' : formatPrice(price)}
                    </span>
                  </div>

                  {!isFree && appliedCoupon && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2 text-emerald-600">
                        <TicketPercent size={16} />
                        Coupon Discount
                      </span>

                      <span className="font-bold text-emerald-600">
                        - {formatPrice(discount)}
                      </span>
                    </div>
                  )}

                  {!isFree && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-500">Payment Method</span>

                      <span className="font-semibold text-slate-700">
                        Pending
                      </span>
                    </div>
                  )}
                </div>

                {/* FINAL TOTAL */}
                <div className="flex items-center justify-between gap-3 py-6">
                  <span className="font-extrabold text-indigo-950">
                    {isFree ? 'Total' : 'Total Payable'}
                  </span>

                  <span className={`text-2xl font-extrabold ${
                    isFree ? 'text-emerald-600' : 'text-indigo-700'
                  }`}>
                    {isFree ? 'FREE' : formatPrice(finalPrice)}
                  </span>
                </div>

                {/* ACTION BUTTON */}
                {isFree ? (
                  <button
                    type="button"
                    onClick={handleFreeEnrollment}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-emerald-100 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        Enrolling...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={19} />
                        Enroll for Free
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePayment}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-800"
                  >
                    <CreditCard size={19} />
                    Continue to Payment
                  </button>
                )}

                {/* SECURITY INFORMATION */}
                <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
                  <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                    <ShieldCheck size={17} className="shrink-0 text-emerald-600" />
                    Secure enrollment process
                  </div>

                  <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                    <BookOpen size={17} className="shrink-0 text-indigo-600" />
                    Access your learning materials
                  </div>

                  <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                    <Lock size={17} className="shrink-0 text-indigo-600" />
                    Protected student account
                  </div>
                </div>

                <p className="mt-6 text-center text-[11px] leading-5 text-slate-400">
                  By continuing, you agree to EduSphere's Terms and Conditions.
                </p>
              </div>
            </div>

            {!isFree && (
              <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                Payment gateway integration is pending. This is currently a demo checkout.
              </p>
            )}
          </aside>
        </div>
      </section>
    </main>
  )
}

export default Checkout
