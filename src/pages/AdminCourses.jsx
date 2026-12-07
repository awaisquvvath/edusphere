import { useEffect, useMemo, useState } from 'react'
import {
  GraduationCap,
  BookOpen,
  Menu,
  X,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  IndianRupee,
  Eye,
  EyeOff,
  Layers3,
  Clock3,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

const emptyForm = {
  title: '',
  category: '',
  instructor: '',
  duration: '',
  price: '0',
  is_free: true,
  description: '',
  is_published: true,
}

export default function AdminCourses() {

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadCourses() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setCourses(data || [])

    setLoading(false)
  }

  useEffect(() => {
    loadCourses()
  }, [])

  const categories = useMemo(
    () => ['All', ...new Set(courses.map(c => c.category).filter(Boolean))],
    [courses],
  )

  const filteredCourses = courses.filter(course => {
    const matchesSearch =
      course.title?.toLowerCase().includes(search.toLowerCase()) ||
      course.instructor?.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      categoryFilter === 'All' || course.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  const publishedCount = courses.filter(c => c.is_published).length
  const freeCount = courses.filter(c => c.is_free).length

  function makeSlug(title) {
    return title.toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  function openAddForm() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  function openEditForm(course) {
    setEditingId(course.id)
    setForm({
      title: course.title || '',
      category: course.category || '',
      instructor: course.instructor || '',
      duration: course.duration || '',
      price: String(course.price ?? 0),
      is_free: course.is_free,
      description: course.description || '',
      is_published: course.is_published,
    })
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    const price = Number(form.price)

    if (
      !form.title.trim() ||
      !form.category.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError('Please enter a valid title, category and price.')
      setSaving(false)
      return
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      price: form.is_free ? 0 : price,
    }

    const result = editingId
      ? await supabase.from('courses').update(payload).eq('id', editingId)
      : await supabase.from('courses').insert({
          id: makeSlug(form.title),
          ...payload,
        })

    if (result.error) {
      setError(result.error.message)
    } else {
      setShowForm(false)
      setForm(emptyForm)
      setEditingId(null)
      setSuccess(editingId ? 'Course updated successfully.' : 'Course added successfully.')
      await loadCourses()
    }

    setSaving(false)
  }

  async function deleteCourse(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this course?',
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id)

    if (error) setError(error.message)
    else {
      setSuccess('Course deleted successfully.')
      await loadCourses()
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

      {/* Common Admin Sidebar */}
<AdminSidebar
  active="courses"
  mobileMenu={mobileMenu}
  setMobileMenu={setMobileMenu}
/>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-72">

        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                Course Management
              </h1>
              <p className="hidden text-sm text-slate-500 sm:block">
                Manage your learning platform
              </p>
            </div>
          </div>

          <button
            onClick={loadCourses}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 sm:p-8">

          {/* Page Heading */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-1 text-sm font-semibold text-indigo-600">
                Administration / Courses
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                All Courses
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Create, update and organize your courses.
              </p>
            </div>

            <button
              onClick={openAddForm}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={19} />
              Add New Course
            </button>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          {/* Statistics */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Courses"
              value={courses.length}
              icon={BookOpen}
              iconClass="bg-indigo-50 text-indigo-600"
              note="Courses in platform"
            />

            <StatCard
              title="Published"
              value={publishedCount}
              icon={Layers3}
              iconClass="bg-blue-50 text-blue-600"
              note="Visible to students"
            />

            <StatCard
              title="Free Courses"
              value={freeCount}
              icon={GraduationCap}
              iconClass="bg-emerald-50 text-emerald-600"
              note="Available for free"
            />

            <StatCard
              title="Paid Courses"
              value={courses.length - freeCount}
              icon={IndianRupee}
              iconClass="bg-purple-50 text-purple-600"
              note="Premium courses"
            />

          </div>

          {/* Course List */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
              <div>
                <h3 className="font-extrabold text-slate-900">
                  Course Library
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredCourses.length} courses found
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-60"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading courses...
              </div>
            ) : filteredCourses.length === 0 ? (
              <div className="p-12 text-center">
                <BookOpen className="mx-auto mb-3 text-slate-300" size={36} />
                <h3 className="font-bold text-slate-800">No courses found</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search or add a new course.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-bold">Course</th>
                      <th className="px-6 py-4 font-bold">Category</th>
                      <th className="px-6 py-4 font-bold">Duration</th>
                      <th className="px-6 py-4 font-bold">Price</th>
                      <th className="px-6 py-4 font-bold">Status</th>
                      <th className="px-6 py-4 text-right font-bold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredCourses.map(course => (
                      <tr key={course.id} className="transition hover:bg-slate-50/70">

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <BookOpen size={21} />
                            </div>
                            <div>
                              <p className="max-w-xs font-bold text-slate-800">
                                {course.title}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {course.instructor || 'No instructor assigned'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {course.category || 'Uncategorized'}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          <span className="flex items-center gap-2">
                            <Clock3 size={15} className="text-slate-400" />
                            {course.duration || 'Not set'}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm font-bold text-slate-800">
                          {course.is_free ? 'Free' : `₹${course.price}`}
                        </td>

                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                            course.is_published
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}>
                            {course.is_published ? (
                              <><Eye size={13} /> Published</>
                            ) : (
                              <><EyeOff size={13} /> Draft</>
                            )}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(course)}
                              title="Edit course"
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => deleteCourse(course.id)}
                              title="Delete course"
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}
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

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="my-auto w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {editingId ? 'Edit Course' : 'Create New Course'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the course information below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="grid gap-5 p-6 sm:grid-cols-2">

              <FormField label="Course Title">
                <input
                  required
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Complete Web Development"
                  className="form-input"
                />
              </FormField>

              <FormField label="Category">
                <input
                  required
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Development"
                  className="form-input"
                />
              </FormField>

              <FormField label="Instructor">
                <input
                  value={form.instructor}
                  onChange={e => setForm({ ...form, instructor: e.target.value })}
                  placeholder="Instructor name"
                  className="form-input"
                />
              </FormField>

              <FormField label="Duration">
                <input
                  value={form.duration}
                  onChange={e => setForm({ ...form, duration: e.target.value })}
                  placeholder="e.g. 8 Weeks"
                  className="form-input"
                />
              </FormField>

              <FormField label="Course Price (INR)">
                <input
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  disabled={form.is_free}
                  className="form-input disabled:bg-slate-100"
                />
              </FormField>

              <div className="flex flex-col justify-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_free}
                    onChange={e => setForm({ ...form, is_free: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Free Course
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={e => setForm({ ...form, is_published: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Publish Course
                </label>
              </div>

              <div className="sm:col-span-2">
                <FormField label="Course Description">
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    placeholder="Write a short description about this course..."
                    className="form-input resize-none"
                  />
                </FormField>
              </div>

              {error && (
                <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .form-input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 11px 13px;
          font-size: 14px;
          outline: none;
          transition: 150ms;
          color: #1e293b;
          background: white;
        }
        .form-input:focus {
          border-color: #818cf8;
          box-shadow: 0 0 0 3px #e0e7ff;
        }
        .form-input::placeholder {
          color: #94a3b8;
        }
      `}</style>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, iconClass, note }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-extrabold text-slate-900">
            {value}
          </h3>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{note}</p>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  )
}