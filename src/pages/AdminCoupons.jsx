import { useEffect, useMemo, useState } from 'react'
import {
  TicketPercent,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CalendarDays,
  BookOpen,
  Percent,
  IndianRupee,
  AlertCircle,
  Copy,
  Menu,
  X,
  Users,
  Tag,
  Clock3,
  Filter,
  ChevronDown,
  Power,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

const emptyForm = {
  code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: '',
  min_order_amount: '0',
  max_discount: '',
  course_id: '',
  usage_limit: '',
  per_user_limit: '1',
  starts_at: '',
  expires_at: '',
  is_active: true,
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50'

function formatDate(value) {
  if (!value) return 'No expiry'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'No expiry'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function toLocalDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function StatCard({ title, value, note, icon: Icon, iconClass }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-400">{note}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

function FormField({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [actionId, setActionId] = useState(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadData() {
    setLoading(true)
    setError('')

    const [couponResult, courseResult] = await Promise.all([
      supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('courses')
        .select('id, title')
        .order('title'),
    ])

    if (couponResult.error) {
      setError(couponResult.error.message)
    } else {
      setCoupons(couponResult.data || [])
    }

    if (courseResult.error) {
      setError(courseResult.error.message)
    } else {
      setCourses(courseResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const activeCount = coupons.filter((coupon) => coupon.is_active).length
  const inactiveCount = coupons.length - activeCount
  const totalRedemptions = coupons.reduce(
    (total, coupon) => total + Number(coupon.used_count || 0),
    0,
  )

  const filteredCoupons = useMemo(() => {
    const query = search.trim().toLowerCase()

    return coupons.filter((coupon) => {
      const matchesSearch =
        !query ||
        coupon.code?.toLowerCase().includes(query) ||
        coupon.description?.toLowerCase().includes(query) ||
        courses
          .find((course) => course.id === coupon.course_id)
          ?.title?.toLowerCase()
          .includes(query)

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && coupon.is_active) ||
        (statusFilter === 'Inactive' && !coupon.is_active)

      return matchesSearch && matchesStatus
    })
  }, [coupons, courses, search, statusFilter])

  function getCourseName(courseId) {
    if (!courseId) return 'All courses'
    return courses.find((course) => course.id === courseId)?.title || 'Selected course'
  }

  function getDiscountLabel(coupon) {
    return coupon.discount_type === 'percentage'
      ? `${Number(coupon.discount_value)}% OFF`
      : `₹${Number(coupon.discount_value).toLocaleString('en-IN')} OFF`
  }

  function openAddForm() {
    setEditingCoupon(null)
    setForm(emptyForm)
    setError('')
    setShowForm(true)
  }

  function openEditForm(coupon) {
    setEditingCoupon(coupon)
    setForm({
      code: coupon.code || '',
      description: coupon.description || '',
      discount_type: coupon.discount_type || 'percentage',
      discount_value: String(coupon.discount_value ?? ''),
      min_order_amount: String(coupon.min_order_amount ?? 0),
      max_discount:
        coupon.max_discount == null ? '' : String(coupon.max_discount),
      course_id: coupon.course_id || '',
      usage_limit:
        coupon.usage_limit == null ? '' : String(coupon.usage_limit),
      per_user_limit: String(coupon.per_user_limit ?? 1),
      starts_at: toLocalDateTime(coupon.starts_at),
      expires_at: toLocalDateTime(coupon.expires_at),
      is_active: Boolean(coupon.is_active),
    })
    setError('')
    setShowForm(true)
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setForm((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const discountValue = Number(form.discount_value)
    const minimumAmount = Number(form.min_order_amount)
    const maxDiscount =
      form.discount_type === 'percentage' && form.max_discount !== ''
        ? Number(form.max_discount)
        : null
    const usageLimit =
      form.usage_limit === '' ? null : Number(form.usage_limit)
    const perUserLimit = Number(form.per_user_limit)

    if (!form.code.trim()) {
      setError('Please enter a coupon code.')
      return
    }

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      setError('Please enter a valid discount value.')
      return
    }

    if (form.discount_type === 'percentage' && discountValue > 100) {
      setError('Percentage discount cannot exceed 100%.')
      return
    }

    if (!Number.isFinite(minimumAmount) || minimumAmount < 0) {
      setError('Minimum order amount cannot be negative.')
      return
    }

    if (
      maxDiscount !== null &&
      (!Number.isFinite(maxDiscount) || maxDiscount <= 0)
    ) {
      setError('Maximum discount must be greater than zero.')
      return
    }

    if (
      usageLimit !== null &&
      (!Number.isInteger(usageLimit) || usageLimit <= 0)
    ) {
      setError('Usage limit must be a positive whole number.')
      return
    }

    if (!Number.isInteger(perUserLimit) || perUserLimit <= 0) {
      setError('Per-student limit must be a positive whole number.')
      return
    }

    if (form.starts_at && form.expires_at) {
      if (new Date(form.expires_at) <= new Date(form.starts_at)) {
        setError('Expiry date must be later than the start date.')
        return
      }
    }

    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discount_type: form.discount_type,
      discount_value: discountValue,
      min_order_amount: minimumAmount,
      max_discount: maxDiscount,
      course_id: form.course_id || null,
      usage_limit: usageLimit,
      per_user_limit: perUserLimit,
      starts_at: form.starts_at
        ? new Date(form.starts_at).toISOString()
        : null,
      expires_at: form.expires_at
        ? new Date(form.expires_at).toISOString()
        : null,
      is_active: form.is_active,
    }

    setSaving(true)

    const result = editingCoupon
      ? await supabase
          .from('coupons')
          .update(payload)
          .eq('id', editingCoupon.id)
      : await supabase.from('coupons').insert(payload)

    if (result.error) {
      setError(
        result.error.code === '23505'
          ? 'This coupon code already exists.'
          : result.error.message,
      )
      setSaving(false)
      return
    }

    setSaving(false)
    setShowForm(false)
    setEditingCoupon(null)
    setSuccess(
      editingCoupon
        ? 'Coupon updated successfully.'
        : 'Coupon created successfully.',
    )
    await loadData()
  }

  async function toggleCouponStatus(coupon) {
    setActionId(coupon.id)
    setError('')

    const { error: updateError } = await supabase
      .from('coupons')
      .update({ is_active: !coupon.is_active })
      .eq('id', coupon.id)

    if (updateError) {
      setError(updateError.message)
    } else {
      setSuccess(
        coupon.is_active
          ? 'Coupon deactivated successfully.'
          : 'Coupon activated successfully.',
      )
      await loadData()
    }

    setActionId(null)
  }

  async function deleteCoupon(coupon) {
    if (Number(coupon.used_count || 0) > 0) {
      setError(
        'This coupon has redemption history. Deactivate it instead of deleting it.',
      )
      return
    }

    const confirmed = window.confirm(
      `Delete coupon "${coupon.code}"? This action cannot be undone.`,
    )
    if (!confirmed) return

    setActionId(coupon.id)
    setError('')

    const { error: deleteError } = await supabase
      .from('coupons')
      .delete()
      .eq('id', coupon.id)

    if (deleteError) {
      setError(deleteError.message)
    } else {
      setSuccess('Coupon deleted successfully.')
      await loadData()
    }

    setActionId(null)
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code)
      setSuccess('Coupon code copied.')
      setError('')
    } catch {
      setError('Unable to copy coupon code.')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar
        active="coupons"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                Coupon Management
              </h1>
              <p className="hidden text-sm text-slate-500 sm:block">
                Manage promotional offers and discounts
              </p>
            </div>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 sm:p-8">
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1 text-sm font-semibold text-indigo-600">
                Administration / Coupons
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Coupons & Discounts
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-500">
                Create promotional codes, set usage limits and control which
                courses each offer applies to.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={19} />
              Create Coupon
            </button>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span className="break-all">{error}</span>
              <button
                onClick={() => setError('')}
                className="ml-auto text-red-500 hover:text-red-700"
                aria-label="Dismiss error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={18} />
              <span>{success}</span>
              <button
                onClick={() => setSuccess('')}
                className="ml-auto text-emerald-600 hover:text-emerald-800"
                aria-label="Dismiss success message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Coupons"
              value={coupons.length}
              note="All created coupon codes"
              icon={TicketPercent}
              iconClass="bg-indigo-50 text-indigo-600"
            />
            <StatCard
              title="Active Coupons"
              value={activeCount}
              note="Currently enabled offers"
              icon={CheckCircle2}
              iconClass="bg-emerald-50 text-emerald-600"
            />
            <StatCard
              title="Inactive Coupons"
              value={inactiveCount}
              note="Disabled offers"
              icon={XCircle}
              iconClass="bg-amber-50 text-amber-600"
            />
            <StatCard
              title="Total Redemptions"
              value={totalRedemptions}
              note="Recorded coupon usage"
              icon={Users}
              iconClass="bg-purple-50 text-purple-600"
            />
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900">Coupon Library</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredCoupons.length} of {coupons.length} coupons
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
                <div className="relative flex-1 lg:w-72">
                  <Search
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search coupon or course..."
                    className={`${inputClass} py-2.5 pl-10`}
                  />
                </div>

                <div className="relative sm:w-40">
                  <Filter
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className={`${inputClass} appearance-none py-2.5 pl-9 pr-9`}
                  >
                    <option>All</option>
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                  <ChevronDown
                    size={15}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 p-14 text-sm text-slate-500">
                <RefreshCw size={18} className="animate-spin" />
                Loading coupons...
              </div>
            ) : filteredCoupons.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                  <TicketPercent size={27} />
                </div>
                <h3 className="mt-4 font-bold text-slate-800">
                  {coupons.length === 0 ? 'No coupons created yet' : 'No matching coupons'}
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                  {coupons.length === 0
                    ? 'Create your first discount code to start managing promotional offers.'
                    : 'Try changing your search or status filter.'}
                </p>
                {coupons.length === 0 && (
                  <button
                    onClick={openAddForm}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    <Plus size={17} />
                    Create Coupon
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-bold">Coupon</th>
                      <th className="px-6 py-4 font-bold">Discount</th>
                      <th className="px-6 py-4 font-bold">Applicable to</th>
                      <th className="px-6 py-4 font-bold">Usage</th>
                      <th className="px-6 py-4 font-bold">Expiry</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                      <th className="px-6 py-4 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredCoupons.map((coupon) => {
                      const used = Number(coupon.used_count || 0)
                      const limit = coupon.usage_limit
                      const usagePercent =
                        limit && limit > 0
                          ? Math.min((used / limit) * 100, 100)
                          : 0
                      const hasExpired =
                        coupon.expires_at &&
                        new Date(coupon.expires_at).getTime() <= Date.now()
                      const isAvailable =
                        coupon.is_active && !hasExpired &&
                        (!limit || used < limit)

                      return (
                        <tr
                          key={coupon.id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <TicketPercent size={19} />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="font-extrabold tracking-wide text-slate-800">
                                    {coupon.code}
                                  </p>
                                  <button
                                    onClick={() => copyCode(coupon.code)}
                                    title="Copy coupon code"
                                    className="rounded-md p-1 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                                  >
                                    <Copy size={14} />
                                  </button>
                                </div>
                                <p className="mt-1 max-w-52 truncate text-xs text-slate-500">
                                  {coupon.description || 'No description added'}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-700">
                              {coupon.discount_type === 'percentage' ? (
                                <Percent size={13} />
                              ) : (
                                <IndianRupee size={13} />
                              )}
                              {getDiscountLabel(coupon)}
                            </span>
                            {coupon.discount_type === 'percentage' &&
                              coupon.max_discount && (
                                <p className="mt-1.5 text-[11px] text-slate-400">
                                  Max ₹{Number(coupon.max_discount).toLocaleString('en-IN')}
                                </p>
                              )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <BookOpen size={15} className="shrink-0 text-slate-400" />
                              <span className="max-w-40 truncate">
                                {getCourseName(coupon.course_id)}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <p className="text-sm font-bold text-slate-700">
                              {used}
                              <span className="font-medium text-slate-400">
                                {' / '}{limit ?? 'Unlimited'}
                              </span>
                            </p>
                            {limit && (
                              <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-indigo-500"
                                  style={{ width: `${usagePercent}%` }}
                                />
                              </div>
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <CalendarDays size={15} className="text-slate-400" />
                              {formatDate(coupon.expires_at)}
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                                isAvailable
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {isAvailable ? (
                                <CheckCircle2 size={13} />
                              ) : (
                                <XCircle size={13} />
                              )}
                              {hasExpired
                                ? 'Expired'
                                : limit && used >= limit
                                  ? 'Limit reached'
                                  : coupon.is_active
                                    ? 'Active'
                                    : 'Inactive'}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEditForm(coupon)}
                                title="Edit coupon"
                                className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                <Pencil size={16} />
                              </button>
                              <button
                                onClick={() => toggleCouponStatus(coupon)}
                                disabled={actionId === coupon.id}
                                title={coupon.is_active ? 'Deactivate coupon' : 'Activate coupon'}
                                className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-50"
                              >
                                <Power size={16} />
                              </button>
                              <button
                                onClick={() => deleteCoupon(coupon)}
                                disabled={actionId === coupon.id || used > 0}
                                title={
                                  used > 0
                                    ? 'Cannot delete a coupon with redemption history'
                                    : 'Delete coupon'
                                }
                                className="rounded-lg border border-red-100 p-2.5 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="mt-6 text-center text-xs text-slate-400">
            EduSphere Administration Panel
          </p>
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:items-center sm:p-6">
          <form
            onSubmit={handleSubmit}
            className="my-3 w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <TicketPercent size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                    {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Configure the offer details and eligibility.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close coupon form"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[calc(100vh-190px)] space-y-6 overflow-y-auto p-5 sm:p-7">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Tag size={16} className="text-indigo-600" />
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Offer details
                  </h3>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Coupon code *" hint="Students will enter this code at checkout.">
                    <input
                      name="code"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="e.g. WELCOME20"
                      maxLength={40}
                      required
                      className={`${inputClass} font-bold uppercase tracking-wide`}
                    />
                  </FormField>

                  <FormField label="Discount type *">
                    <select
                      name="discount_type"
                      value={form.discount_type}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="percentage">Percentage discount (%)</option>
                      <option value="fixed">Fixed amount (₹)</option>
                    </select>
                  </FormField>

                  <FormField label="Discount value *">
                    <input
                      type="number"
                      name="discount_value"
                      value={form.discount_value}
                      onChange={handleChange}
                      min="0.01"
                      max={form.discount_type === 'percentage' ? '100' : undefined}
                      step="0.01"
                      required
                      placeholder={form.discount_type === 'percentage' ? '20' : '200'}
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Minimum order amount (₹)">
                    <input
                      type="number"
                      name="min_order_amount"
                      value={form.min_order_amount}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      className={inputClass}
                    />
                  </FormField>

                  {form.discount_type === 'percentage' && (
                    <FormField
                      label="Maximum discount (₹)"
                      hint="Optional cap for percentage-based discounts."
                    >
                      <input
                        type="number"
                        name="max_discount"
                        value={form.max_discount}
                        onChange={handleChange}
                        min="0.01"
                        step="0.01"
                        placeholder="No maximum"
                        className={inputClass}
                      />
                    </FormField>
                  )}

                  <FormField label="Applicable course">
                    <select
                      name="course_id"
                      value={form.course_id}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">All courses</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>
              </section>

              <section className="border-t border-slate-100 pt-5">
                <div className="mb-4 flex items-center gap-2">
                  <Users size={16} className="text-indigo-600" />
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Usage limits
                  </h3>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Total usage limit" hint="Leave blank for unlimited usage.">
                    <input
                      type="number"
                      name="usage_limit"
                      value={form.usage_limit}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      placeholder="Unlimited"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Per-student usage limit *">
                    <input
                      type="number"
                      name="per_user_limit"
                      value={form.per_user_limit}
                      onChange={handleChange}
                      min="1"
                      step="1"
                      required
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </section>

              <section className="border-t border-slate-100 pt-5">
                <div className="mb-4 flex items-center gap-2">
                  <Clock3 size={16} className="text-indigo-600" />
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Schedule
                  </h3>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField label="Start date">
                    <input
                      type="datetime-local"
                      name="starts_at"
                      value={form.starts_at}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Expiry date">
                    <input
                      type="datetime-local"
                      name="expires_at"
                      value={form.expires_at}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </section>

              <section className="border-t border-slate-100 pt-5">
                <FormField label="Description" hint="Optional note to help identify this promotion.">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Describe this coupon offer..."
                    className={`${inputClass} resize-none`}
                  />
                </FormField>
              </section>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 accent-indigo-600"
                />
                <span>
                  <span className="block text-sm font-bold text-slate-800">
                    Activate coupon
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    When enabled and within its schedule and limits, this
                    coupon can be used by eligible students.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <RefreshCw size={16} className="animate-spin" />}
                {saving
                  ? 'Saving...'
                  : editingCoupon
                    ? 'Update Coupon'
                    : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
