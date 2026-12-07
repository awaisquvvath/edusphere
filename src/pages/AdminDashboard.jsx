
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'
import {
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  RefreshCw,
  Menu,
  ArrowRight,
} from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    enrollments: 0,
    published: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  async function loadDashboard() {
    setLoading(true)
    setError('')

    const [
      studentsResult,
      coursesResult,
      enrollmentsResult,
      publishedResult,
    ] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
      supabase.from('courses').select('*', { count: 'exact', head: true }),
      supabase.from('enrollments').select('*', { count: 'exact', head: true }),
      supabase.from('courses').select('*', { count: 'exact', head: true }).eq('is_published', true),
    ])

    const failed = [
      studentsResult,
      coursesResult,
      enrollmentsResult,
      publishedResult,
    ].find((result) => result.error)

    if (failed) {
      setError(failed.error.message)
    } else {
      setStats({
        students: studentsResult.count || 0,
        courses: coursesResult.count || 0,
        enrollments: enrollmentsResult.count || 0,
        published: publishedResult.count || 0,
      })
    }

    setLoading(false)
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const statCards = [
    {
      title: 'Total Students',
      value: stats.students,
      icon: Users,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Total Courses',
      value: stats.courses,
      icon: BookOpen,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Total Enrollments',
      value: stats.enrollments,
      icon: GraduationCap,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Published Courses',
      value: stats.published,
      icon: ClipboardList,
      color: 'bg-emerald-50 text-emerald-600',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        active="dashboard"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Dashboard Overview
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Manage your learning platform
              </p>
            </div>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 sm:p-8">
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {card.title}
                      </p>
                      <h2 className="mt-3 text-3xl font-bold text-slate-900">
                        {loading ? '...' : card.value}
                      </h2>
                    </div>

                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Course Management
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Create, update and manage your platform courses.
                </p>
              </div>

              <Link
                to="/admin/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
              >
                <BookOpen size={18} />
                Manage Courses
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-indigo-50 p-6">
              <p className="text-sm text-indigo-700">Student Accounts</p>
              <p className="mt-2 text-3xl font-bold text-indigo-950">
                {loading ? '...' : stats.students}
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50 p-6">
              <p className="text-sm text-emerald-700">Available Courses</p>
              <p className="mt-2 text-3xl font-bold text-emerald-950">
                {loading ? '...' : stats.published}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
