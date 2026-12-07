
import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  Users,
  ClipboardList,
  Search,
  RefreshCw,
  Menu,
  CalendarDays,
  Mail,
  Phone,
  User,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState([])
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    loadEnrollments()
  }, [])

  async function loadEnrollments() {
    setLoading(true)
    setError('')

    const [enrollmentResult, profileResult] = await Promise.all([
      supabase
        .from('enrollments')
        .select('*')
        .order('enrolled_at', { ascending: false }),

      supabase
        .from('profiles')
        .select('id, full_name, email, phone'),
    ])

    if (enrollmentResult.error) {
      setError(enrollmentResult.error.message)
      setEnrollments([])
    } else {
      setEnrollments(enrollmentResult.data || [])
    }

    if (profileResult.error) {
      setError(profileResult.error.message)
      setProfiles([])
    } else {
      setProfiles(profileResult.data || [])
    }

    setLoading(false)
  }

  const getStudent = (userId) => {
    return profiles.find((profile) => profile.id === userId)
  }

  const filteredEnrollments = useMemo(() => {
    const query = search.toLowerCase().trim()

    if (!query) return enrollments

    return enrollments.filter((item) => {
      const student = profiles.find(
        (profile) => profile.id === item.user_id,
      )

      return (
        item.title?.toLowerCase().includes(query) ||
        item.course_id?.toLowerCase().includes(query) ||
        student?.full_name?.toLowerCase().includes(query) ||
        student?.email?.toLowerCase().includes(query)
      )
    })
  }, [enrollments, profiles, search])

  const totalEnrollments = enrollments.length
  const totalStudents = new Set(enrollments.map((item) => item.user_id)).size
  const totalCourses = new Set(enrollments.map((item) => item.course_id)).size

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Common Admin Sidebar */}
      <AdminSidebar
        active="enrollments"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:ml-72">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Enrollments
              </h2>
              <p className="hidden text-sm text-slate-500 sm:block">
                Manage all student course enrollments
              </p>
            </div>
          </div>

          <button
            onClick={loadEnrollments}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="space-y-6 p-4 sm:p-8">

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Unable to load data</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Enrollments"
              value={totalEnrollments}
              icon={<ClipboardList size={22} />}
            />

            <StatCard
              title="Enrolled Students"
              value={totalStudents}
              icon={<Users size={22} />}
            />

            <StatCard
              title="Courses Enrolled"
              value={totalCourses}
              icon={<BookOpen size={22} />}
            />
          </div>

          {/* Enrollment Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  All Enrollments
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View students and their enrolled courses
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student or course..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading enrollments...
              </div>
            ) : filteredEnrollments.length === 0 ? (
              <div className="p-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <ClipboardList size={24} />
                </div>

                <h4 className="font-semibold text-slate-800">
                  No enrollments found
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  Enrolled students will appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">

                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Student
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Course
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Enrollment Date
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Progress
                      </th>
                      <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredEnrollments.map((item) => {
                      const student = getStudent(item.user_id)
                      const progress = Number(item.progress || 0)

                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                <User size={19} />
                              </div>

                              <div>
                                <p className="font-semibold text-slate-900">
                                  {student?.full_name || 'Unknown Student'}
                                </p>

                                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                  <Mail size={12} />
                                  {student?.email || 'Email unavailable'}
                                </p>

                                {student?.phone && (
                                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                    <Phone size={12} />
                                    {student.phone}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.title || item.course_id || 'Untitled Course'}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.category || 'General'}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-sm text-slate-600">
                            <span className="flex items-center gap-2">
                              <CalendarDays size={15} />
                              {item.enrolled_at
                                ? new Date(item.enrolled_at).toLocaleDateString('en-IN')
                                : 'Not available'}
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <div className="w-32">
                              <div className="mb-2 flex justify-between text-xs">
                                <span className="font-semibold text-slate-700">
                                  {progress}%
                                </span>
                              </div>

                              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-indigo-600 transition-all"
                                  style={{
                                    width: `${Math.min(100, Math.max(0, progress))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            {progress >= 100 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                <CheckCircle2 size={14} />
                                Completed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                                <BookOpen size={14} />
                                Learning
                              </span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>

                </table>
              </div>
            )}

            <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
              Showing {filteredEnrollments.length} of {totalEnrollments} enrollments
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </h3>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          {icon}
        </div>
      </div>
    </div>
  )
}
