
import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  Search,
  RefreshCw,
  CalendarDays,
  UserRound,
  BookOpen,
  Hash,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)

  const loadCertificates = async () => {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('certificates')
      .select(
        'id, user_id, course_id, certificate_number, student_name, course_title, issued_at'
      )
      .order('issued_at', { ascending: false })

    if (error) {
      setError(error.message)
      setCertificates([])
    } else {
      setCertificates(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadCertificates()
  }, [])

  const filteredCertificates = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return certificates

    return certificates.filter((certificate) =>
      [
        certificate.student_name,
        certificate.course_title,
        certificate.certificate_number,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    )
  }, [certificates, search])

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        active="certificates"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <span className="text-xl">☰</span>
            </button>

            <div>
              <h1 className="text-lg font-extrabold text-indigo-950">
                Certificate Management
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage student course certificates
              </p>
            </div>
          </div>

          <button
            onClick={loadCertificates}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <Award size={30} />
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Certificates Issued
                  </p>
                  <h2 className="mt-1 text-3xl font-extrabold text-indigo-950">
                    {certificates.length}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <ShieldCheck size={19} />
                Certificate Records
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-indigo-950">
                  All Certificates
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Search certificates by student, course or certificate number.
                </p>
              </div>

              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search certificates..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {loading ? (
              <div className="py-16 text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                <p className="mt-4 text-sm text-slate-500">
                  Loading certificates...
                </p>
              </div>
            ) : filteredCertificates.length === 0 ? (
              <div className="py-16 text-center">
                <Award size={42} className="mx-auto text-slate-300" />
                <h3 className="mt-4 font-bold text-indigo-950">
                  {search ? 'No Matching Certificates' : 'No Certificates Yet'}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  {search
                    ? 'Try searching with another name or certificate number.'
                    : 'Certificates generated by students will appear here.'}
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4 text-xs font-semibold text-slate-500">
                  Showing {filteredCertificates.length} of {certificates.length} certificates
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                        <th className="px-4 py-4 font-bold">Student</th>
                        <th className="px-4 py-4 font-bold">Course</th>
                        <th className="px-4 py-4 font-bold">Certificate Number</th>
                        <th className="px-4 py-4 font-bold">Issue Date</th>
                        <th className="px-4 py-4 font-bold">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredCertificates.map((certificate) => (
                        <tr
                          key={certificate.id}
                          className="border-b border-slate-50 transition hover:bg-slate-50"
                        >
                          <td className="px-4 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                <UserRound size={19} />
                              </div>
                              <div>
                                <p className="font-bold text-indigo-950">
                                  {certificate.student_name}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                  Student
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-5">
                            <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                              <BookOpen size={16} className="text-indigo-500" />
                              {certificate.course_title}
                            </div>
                          </td>

                          <td className="px-4 py-5">
                            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700">
                              <Hash size={15} />
                              {certificate.certificate_number}
                            </div>
                          </td>

                          <td className="px-4 py-5">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                              <CalendarDays size={16} className="text-slate-400" />
                              {new Date(certificate.issued_at).toLocaleDateString()}
                            </div>
                          </td>

                          <td className="px-4 py-5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                              <ShieldCheck size={14} />
                              Issued
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
