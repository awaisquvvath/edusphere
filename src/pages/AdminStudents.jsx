
import { useEffect, useState } from 'react'
import {
  GraduationCap,
  Users,
  Menu,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CalendarDays,
  Eye,
  X,
  Trash2,
  AlertTriangle,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [deleteStudent, setDeleteStudent] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadStudents() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setStudents(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadStudents()
  }, [])

  async function handleDeleteStudent() {
    if (!deleteStudent || deleting) return

    setDeleting(true)
    setError('')
    setSuccess('')

    try {
      const { data, error } = await supabase.functions.invoke(
        'admin-delete-student',
        {
          body: {
            studentId: deleteStudent.id,
          },
        }
      )

      console.log('DELETE RESPONSE:', { data, error })
      console.log('DELETE DETAILS:', JSON.stringify(data, null, 2))

      if (error) throw error

      if (data?.error) {
        throw new Error(data.error)
      }

      if (!data?.success) {
        throw new Error('Student could not be deleted.')
      }

      setStudents((prev) =>
        prev.filter((student) => student.id !== deleteStudent.id)
      )

      if (selectedStudent?.id === deleteStudent.id) {
        setSelectedStudent(null)
      }

      setSuccess(
        `${deleteStudent.full_name || 'Student'} has been deleted successfully.`
      )

      setDeleteStudent(null)
    } catch (err) {
      setError(
        err.message || 'Unable to delete student. Please try again.'
      )
    } finally {
      setDeleting(false)
    }
  }

  const filteredStudents = students.filter((student) =>
    `${student.full_name || ''} ${student.email || ''} ${student.phone || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar
        active="students"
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
              <h1 className="text-lg font-extrabold sm:text-xl">
                Student Management
              </h1>
              <p className="hidden text-sm text-slate-500 sm:block">
                Manage registered students
              </p>
            </div>
          </div>

          <button
            onClick={loadStudents}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="p-5 sm:p-8">
          <div className="mb-7">
            <p className="mb-1 text-sm font-semibold text-indigo-600">
              Administration / Students
            </p>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              All Students
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              View and manage registered student accounts.
            </p>
          </div>

          {success && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
              <CheckCircle2 size={19} />
              {success}
              <button
                onClick={() => setSuccess('')}
                className="ml-auto"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertTriangle size={19} />
              <span>{error}</span>
              <button
                onClick={() => setError('')}
                className="ml-auto"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <div className="mb-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Total Students
                  </p>
                  <h3 className="mt-3 text-3xl font-extrabold">
                    {students.length}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400">
                    Registered student accounts
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Users size={24} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500">
                    Search Results
                  </p>
                  <h3 className="mt-3 text-3xl font-extrabold">
                    {filteredStudents.length}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400">
                    Matching student records
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <GraduationCap size={24} />
                </div>
              </div>
            </div>
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5 sm:p-6">
              <div>
                <h3 className="font-extrabold">Student Directory</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredStudents.length} students found
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or phone..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {loading ? (
              <p className="p-12 text-center text-sm text-slate-500">
                Loading students...
              </p>
            ) : filteredStudents.length === 0 ? (
              <div className="p-12 text-center">
                <Users
                  className="mx-auto mb-3 text-slate-300"
                  size={36}
                />
                <h3 className="font-bold">No students found</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Student</th>
                      <th className="px-6 py-4">Contact</th>
                      <th className="px-6 py-4">Joined</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                              {(student.full_name || 'S')
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800">
                                {student.full_name || 'Unnamed Student'}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Student account
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <p className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail size={14} />
                            {student.email || 'No email'}
                          </p>
                          <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                            <Phone size={13} />
                            {student.phone || 'No phone'}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          <span className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-slate-400"
                            />
                            {student.created_at
                              ? new Date(
                                  student.created_at
                                ).toLocaleDateString()
                              : 'Unknown'}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                            Student
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setSelectedStudent(student)}
                              title="View student details"
                              className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Eye size={16} />
                            </button>

                            <button
                              onClick={() => setDeleteStudent(student)}
                              title="Delete student"
                              className="rounded-lg border border-red-100 p-2.5 text-red-600 hover:bg-red-50"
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

      {selectedStudent && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2 className="text-xl font-extrabold">
                  Student Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Account information
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-extrabold text-indigo-700">
                  {(selectedStudent.full_name || 'S')
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">
                    {selectedStudent.full_name || 'Unnamed Student'}
                  </h3>
                  <p className="text-sm text-slate-500">Student</p>
                </div>
              </div>

              <DetailRow label="Email" value={selectedStudent.email} />
              <DetailRow label="Phone" value={selectedStudent.phone} />
              <DetailRow
                label="Registered"
                value={
                  selectedStudent.created_at
                    ? new Date(
                        selectedStudent.created_at
                      ).toLocaleString()
                    : 'Unknown'
                }
              />
              <DetailRow label="User ID" value={selectedStudent.id} />
            </div>

            <div className="flex justify-between border-t border-slate-100 p-5">
              <button
                onClick={() => {
                  setDeleteStudent(selectedStudent)
                  setSelectedStudent(null)
                }}
                className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete Student
              </button>

              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteStudent && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={27} />
            </div>

            <h2 className="text-xl font-extrabold text-slate-900">
              Delete Student?
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{' '}
              <strong className="text-slate-800">
                {deleteStudent.full_name || 'this student'}
              </strong>
              ? This will permanently remove their authentication account.
              This action cannot be undone.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                disabled={deleting}
                onClick={() => setDeleteStudent(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                disabled={deleting}
                onClick={handleDeleteStudent}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    Delete Student
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DetailRow({ label, value }) {
  return (
    <div className="border-b border-slate-100 pb-3">
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="break-all text-sm font-semibold text-slate-700">
        {value || 'Not provided'}
      </p>
    </div>
  )
}
