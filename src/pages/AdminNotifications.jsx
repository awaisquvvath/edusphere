
import { useEffect, useState } from 'react'
import {
  Bell,
  Send,
  Search,
  RefreshCw,
  Users,
  UserRound,
  Megaphone,
  CheckCircle2,
  AlertCircle,
  Info,
  Clock,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminNotifications() {
  const [students, setStudents] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')
  const [recipient, setRecipient] = useState('all')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState('info')
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    const [studentsResult, notificationsResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, email')
        .eq('role', 'student')
        .order('full_name'),

      supabase
        .from('notifications')
        .select('id, user_id, title, message, type, is_read, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ])

    if (studentsResult.error) {
      setError(studentsResult.error.message)
    } else {
      setStudents(studentsResult.data || [])
    }

    if (notificationsResult.error) {
      setError(notificationsResult.error.message)
    } else {
      setNotifications(notificationsResult.data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [])

  const sendNotification = async (e) => {
    e.preventDefault()
    setSuccess('')
    setError('')

    if (!title.trim() || !message.trim()) {
      setError('Please enter both title and message.')
      return
    }

    const selectedStudents =
      recipient === 'all'
        ? students
        : students.filter((student) => student.id === recipient)

    if (selectedStudents.length === 0) {
      setError('No student selected.')
      return
    }

    setSending(true)

    const rows = selectedStudents.map((student) => ({
      user_id: student.id,
      title: title.trim(),
      message: message.trim(),
      type,
      is_read: false,
    }))

    const { error: insertError } = await supabase
      .from('notifications')
      .insert(rows)

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess(
        `Notification sent successfully to ${selectedStudents.length} student(s).`
      )
      setTitle('')
      setMessage('')
      setRecipient('all')
      setType('info')
      await loadData()
    }

    setSending(false)
  }

  const filteredStudents = students.filter((student) =>
    `${student.full_name || ''} ${student.email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const getStudentName = (userId) => {
    const student = students.find((item) => item.id === userId)
    return student?.full_name || 'Student'
  }

  const getTypeIcon = (notificationType) => {
    if (notificationType === 'success') return CheckCircle2
    if (notificationType === 'warning') return AlertCircle
    if (notificationType === 'announcement') return Megaphone
    return Info
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar active="notifications" />

      <div className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Admin / Notifications</p>
              <h1 className="mt-1 text-xl font-bold text-slate-900 md:text-2xl">
                Notifications
              </h1>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 md:px-8">
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Students
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {students.length}
                  </h2>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
                  <Users size={24} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Recent Notifications
                  </p>
                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {notifications.length}
                  </h2>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <Bell size={24} />
                </div>
              </div>
            </div>
          </section>

          <section className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
                  <Send size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Send Notification
                  </h2>
                  <p className="text-sm text-slate-500">
                    Send a message to students
                  </p>
                </div>
              </div>

              {success && (
                <div className="mb-5 flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle2 size={18} className="shrink-0" />
                  {success}
                </div>
              )}

              {error && (
                <div className="mb-5 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={sendNotification} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Recipient
                  </label>
                  <select
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="all">All Students</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.full_name || student.email || 'Student'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Notification Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="info">Information</option>
                    <option value="announcement">Announcement</option>
                    <option value="success">Success</option>
                    <option value="warning">Warning</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Notification Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter notification title"
                    maxLength={120}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your notification message..."
                    rows={5}
                    maxLength={2000}
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <p className="mt-1 text-right text-xs text-slate-400">
                    {message.length}/2000
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={sending || loading || students.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={17} />
                  {sending ? 'Sending...' : 'Send Notification'}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Students
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select a student from the recipient field
                </p>
              </div>

              <div className="relative mb-4">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search students..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="max-h-[390px] space-y-2 overflow-y-auto">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"
                  >
                    <div className="rounded-full bg-indigo-50 p-2.5 text-indigo-700">
                      <UserRound size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {student.full_name || 'Unnamed Student'}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {student.email}
                      </p>
                    </div>
                  </div>
                ))}

                {!loading && filteredStudents.length === 0 && (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No students found.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
                <Clock size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Notifications
                </h2>
                <p className="text-sm text-slate-500">
                  Latest notifications sent to students
                </p>
              </div>
            </div>

            {loading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center">
                <Bell size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  No notifications yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => {
                  const TypeIcon = getTypeIcon(notification.type)

                  return (
                    <div
                      key={notification.id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-start"
                    >
                      <div className="w-fit rounded-xl bg-indigo-50 p-3 text-indigo-700">
                        <TypeIcon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-slate-900">
                            {notification.title}
                          </h3>
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs capitalize text-slate-600">
                            {notification.type || 'info'}
                          </span>
                        </div>

                        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          To: {getStudentName(notification.user_id)} ·{' '}
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 text-xs font-semibold ${
                          notification.is_read
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {notification.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
