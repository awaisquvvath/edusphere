
import { useEffect, useMemo, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { supabase } from '../lib/supabaseClient'
import {
  BarChart3,
  Users,
  ClipboardList,
  TrendingUp,
  Award,
  Search,
  RefreshCw,
  Menu,
  X,
  Trophy,
  BookOpen,
  AlertCircle,
} from 'lucide-react'

export default function AdminQuizAnalytics() {
  const [attempts, setAttempts] = useState([])
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  async function loadAnalytics() {
    setLoading(true)
    setError('')

    try {
      const [
        attemptsResult,
        studentsResult,
        coursesResult,
        lessonsResult,
      ] = await Promise.all([
        supabase
          .from('quiz_attempts')
          .select('*')
          .order('attempted_at', { ascending: false }),

        supabase
          .from('profiles')
          .select('id, full_name, email')
          .eq('role', 'student'),

        supabase
          .from('courses')
          .select('id, title'),

        supabase
          .from('course_lessons')
          .select('id, title'),
      ])

      const results = [
        attemptsResult,
        studentsResult,
        coursesResult,
        lessonsResult,
      ]

      const failed = results.find((result) => result.error)

      if (failed) throw failed.error

      setAttempts(attemptsResult.data || [])
      setStudents(studentsResult.data || [])
      setCourses(coursesResult.data || [])
      setLessons(lessonsResult.data || [])
    } catch (err) {
      setError(err.message || 'Analytics load nahi ho saka.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  const studentMap = useMemo(
    () => Object.fromEntries(
      students.map((student) => [
        student.id,
        student,
      ])
    ),
    [students]
  )

  const courseMap = useMemo(
    () => Object.fromEntries(
      courses.map((course) => [
        course.id,
        course.title,
      ])
    ),
    [courses]
  )

  const lessonMap = useMemo(
    () => Object.fromEntries(
      lessons.map((lesson) => [
        lesson.id,
        lesson.title,
      ])
    ),
    [lessons]
  )

  const getPercentage = (attempt) => {
    const total = Number(attempt.total_questions) || 0
    const score = Number(attempt.score) || 0

    return total > 0
      ? Math.round((score / total) * 100)
      : 0
  }

  const stats = useMemo(() => {
    const total = attempts.length

    const percentages = attempts.map(getPercentage)

    const average = total
      ? Math.round(
          percentages.reduce((sum, value) => sum + value, 0) / total
        )
      : 0

    return {
      total,
      average,
      highest: total ? Math.max(...percentages) : 0,
      lowest: total ? Math.min(...percentages) : 0,
      students: new Set(attempts.map((item) => item.user_id)).size,
    }
  }, [attempts])

  const courseStats = useMemo(() => {
    const grouped = {}

    attempts.forEach((attempt) => {
      const id = attempt.course_id

      if (!grouped[id]) {
        grouped[id] = {
          id,
          title: courseMap[id] || 'Unknown Course',
          attempts: 0,
          totalPercentage: 0,
        }
      }

      grouped[id].attempts += 1
      grouped[id].totalPercentage += getPercentage(attempt)
    })

    return Object.values(grouped)
      .map((course) => ({
        ...course,
        average: Math.round(
          course.totalPercentage / course.attempts
        ),
      }))
      .sort((a, b) => b.attempts - a.attempts)
  }, [attempts, courseMap])

  const studentStats = useMemo(() => {
    const grouped = {}

    attempts.forEach((attempt) => {
      const id = attempt.user_id

      if (!grouped[id]) {
        const student = studentMap[id]

        grouped[id] = {
          id,
          name: student?.full_name || 'Unknown Student',
          email: student?.email || '',
          attempts: 0,
          totalPercentage: 0,
        }
      }

      grouped[id].attempts += 1
      grouped[id].totalPercentage += getPercentage(attempt)
    })

    return Object.values(grouped)
      .map((student) => ({
        ...student,
        average: Math.round(
          student.totalPercentage / student.attempts
        ),
      }))
      .sort((a, b) => b.average - a.average)
  }, [attempts, studentMap])

  const filteredAttempts = attempts.filter((attempt) => {
    const student = studentMap[attempt.user_id]
    const studentName = student?.full_name || ''
    const courseName = courseMap[attempt.course_id] || ''
    const lessonName = lessonMap[attempt.lesson_id] || ''

    const text = `${studentName} ${courseName} ${lessonName}`.toLowerCase()

    return text.includes(search.toLowerCase())
  })

  const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  }

  const statCards = [
    {
      title: 'Total Attempts',
      value: stats.total,
      icon: ClipboardList,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: 'Average Score',
      value: `${stats.average}%`,
      icon: TrendingUp,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Active Students',
      value: stats.students,
      icon: Users,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Highest Score',
      value: `${stats.highest}%`,
      icon: Award,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Lowest Score',
      value: `${stats.lowest}%`,
      icon: BarChart3,
      color: 'bg-rose-50 text-rose-600',
    },
  ]

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50">
      <AdminSidebar
        active="analytics"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen w-full min-w-0 overflow-x-hidden lg:ml-72 lg:w-auto">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Quiz Analytics
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Monitor student quiz performance
              </p>
            </div>
          </div>

          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 overflow-x-hidden p-4 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Quiz Performance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Overview of all student quiz attempts and results.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Unable to load analytics</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
              Loading quiz analytics...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {statCards.map((card) => {
                  const Icon = card.icon

                  return (
                    <div
                      key={card.title}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className={`rounded-xl p-3 ${card.color}`}>
                          <Icon size={21} />
                        </div>
                      </div>

                      <p className="mt-4 text-sm font-medium text-slate-500">
                        {card.title}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {card.value}
                      </p>
                    </div>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Course Performance
                      </h3>
                      <p className="text-xs text-slate-500">
                        Attempts and average scores by course
                      </p>
                    </div>
                  </div>

                  {courseStats.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No course quiz data available.
                    </p>
                  ) : (
                    <div className="space-y-5">
                      {courseStats.map((course) => (
                        <div key={course.id}>
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-800">
                              {course.title}
                            </p>
                            <span className="text-xs text-slate-500">
                              {course.attempts} attempts · {course.average}%
                            </span>
                          </div>

                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-600"
                              style={{
                                width: `${Math.min(course.average, 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                      <Trophy size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Top Students
                      </h3>
                      <p className="text-xs text-slate-500">
                        Ranked by average quiz percentage
                      </p>
                    </div>
                  </div>

                  {studentStats.length === 0 ? (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No student quiz data available.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {studentStats.slice(0, 5).map((student, index) => (
                        <div
                          key={student.id}
                          className="flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-3"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                            {index + 1}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {student.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {student.attempts} quiz attempts
                            </p>
                          </div>

                          <p className="shrink-0 text-sm font-bold text-indigo-700">
                            {student.average}%
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Recent Quiz Attempts
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Detailed student quiz submission history
                    </p>
                  </div>

                  <div className="relative w-full sm:max-w-xs">
                    <Search
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search student, course..."
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div className="w-full overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Student</th>
                        <th className="px-5 py-4 font-semibold">Course</th>
                        <th className="px-5 py-4 font-semibold">Lesson</th>
                        <th className="px-5 py-4 font-semibold">Score</th>
                        <th className="px-5 py-4 font-semibold">Percentage</th>
                        <th className="px-5 py-4 font-semibold">Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredAttempts.map((attempt) => {
                        const percentage = getPercentage(attempt)
                        const student = studentMap[attempt.user_id]

                        return (
                          <tr key={attempt.id} className="hover:bg-slate-50">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-slate-800">
                                {student?.full_name || 'Unknown Student'}
                              </p>
                              <p className="text-xs text-slate-500">
                                {student?.email || ''}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {courseMap[attempt.course_id] || 'Unknown Course'}
                            </td>

                            <td className="px-5 py-4 text-slate-600">
                              {lessonMap[attempt.lesson_id] || 'Lesson'}
                            </td>

                            <td className="px-5 py-4 font-medium text-slate-700">
                              {attempt.score}/{attempt.total_questions}
                            </td>

                            <td className="px-5 py-4">
                              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                                percentage >= 70
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : percentage >= 40
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-rose-50 text-rose-700'
                              }`}>
                                {percentage}%
                              </span>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                              {formatDate(attempt.attempted_at)}
                            </td>
                          </tr>
                        )
                      })}

                      {filteredAttempts.length === 0 && (
                        <tr>
                          <td
                            colSpan="6"
                            className="px-5 py-12 text-center text-sm text-slate-500"
                          >
                            No quiz attempts found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                  Showing {filteredAttempts.length} of {attempts.length} attempts
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
