
import { useState } from 'react'
import {
  Award,
  Search,
  ShieldCheck,
  ShieldX,
  CalendarDays,
  BookOpen,
  UserRound,
  Loader2,
  ArrowLeft,
  GraduationCap,
  BadgeCheck,
  FileCheck2,
  LockKeyhole,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

export default function VerifyCertificate() {
  const [certificateNumber, setCertificateNumber] = useState('')
  const [certificate, setCertificate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const verifyCertificate = async (e) => {
    e.preventDefault()

    if (!certificateNumber.trim()) {
      setError('Please enter a certificate number.')
      setCertificate(null)
      return
    }

    setLoading(true)
    setError('')
    setCertificate(null)

    const { data, error: rpcError } = await supabase.rpc(
      'verify_course_certificate',
      {
        p_certificate_number: certificateNumber.trim(),
      }
    )

    if (rpcError) {
      setError(rpcError.message)
    } else if (data?.valid) {
      setCertificate(data)
    } else {
      setError('No valid certificate was found with this number.')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap size={23} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-indigo-950">
                EduSphere
              </h1>
              <p className="text-[9px] font-bold uppercase tracking-[2px] text-slate-400">
                Learn & Grow
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Breadcrumb */}
        <div className="mb-7 flex items-center gap-2 text-sm text-slate-400">
          <Link to="/" className="transition hover:text-indigo-600">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-indigo-600">
            Certificate Verification
          </span>
        </div>

        {/* Page Heading */}
        <section className="mb-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-indigo-600">
                EduSphere Verification Portal
              </p>

              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-indigo-950 sm:text-4xl">
                Certificate Verification
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                Verify the authenticity of certificates issued by EduSphere.
                Enter the certificate number to check its official record.
              </p>
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600">
              <Award size={34} />
            </div>
          </div>
        </section>

        {/* Information Cards */}
        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={22} />
            </div>
            <h3 className="mt-4 font-bold text-indigo-950">
              Official Verification
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              Check certificates against official EduSphere records.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileCheck2 size={22} />
            </div>
            <h3 className="mt-4 font-bold text-indigo-950">
              Authentic Records
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              View the recorded student and course information.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <LockKeyhole size={22} />
            </div>
            <h3 className="mt-4 font-bold text-indigo-950">
              Secure Checking
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              Verification uses the certificate number only.
            </p>
          </div>
        </section>

        {/* Verification Form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Search size={22} />
              </div>

              <div>
                <h3 className="font-extrabold text-indigo-950">
                  Verify Your Certificate
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the unique certificate number below.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <form onSubmit={verifyCertificate}>
              <label
                htmlFor="certificateNumber"
                className="mb-2 block text-sm font-bold text-slate-700"
              >
                Certificate Number
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1">
                  <input
                    id="certificateNumber"
                    type="text"
                    value={certificateNumber}
                    onChange={(e) => setCertificateNumber(e.target.value)}
                    placeholder="Enter certificate number (e.g. ES-XXXXXXXXXXXX)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Search size={18} />
                  )}
                  {loading ? 'Verifying...' : 'Verify Certificate'}
                </button>
              </div>
            </form>

            {/* Error Result */}
            {error && (
              <div className="mt-6 flex items-start gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                  <ShieldX size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-red-800">
                    Verification Failed
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-red-700">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Successful Result */}
            {certificate && (
              <div className="mt-7 overflow-hidden rounded-2xl border border-emerald-200">
                <div className="flex flex-col gap-3 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                      <BadgeCheck size={28} />
                    </div>

                    <div>
                      <h3 className="font-extrabold text-emerald-800">
                        Certificate Successfully Verified
                      </h3>
                      <p className="mt-1 text-xs text-emerald-700">
                        This certificate exists in EduSphere records.
                      </p>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    Verified
                  </span>
                </div>

                <div className="p-5 sm:p-7">
                  <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[2px] text-indigo-500">
                      Certificate Number
                    </p>
                    <p className="mt-2 break-all text-base font-extrabold text-indigo-950">
                      {certificate.certificate_number}
                    </p>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <UserRound size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Student Name
                        </p>
                        <p className="mt-1 font-bold text-indigo-950">
                          {certificate.student_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <BookOpen size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Course Completed
                        </p>
                        <p className="mt-1 font-bold text-indigo-950">
                          {certificate.course_title}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <CalendarDays size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          Issue Date
                        </p>
                        <p className="mt-1 font-bold text-indigo-950">
                          {new Date(certificate.issued_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-emerald-700">
                    <ShieldCheck size={17} />
                    Verified against EduSphere certificate records.
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Note */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-indigo-950">
              Need to return to EduSphere?
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Explore courses and continue your learning journey.
            </p>
          </div>

          <Link
            to="/courses"
            className="flex w-fit items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
          >
            Explore Courses
            <BookOpen size={16} />
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Certificate verification is based on records available in the EduSphere database.
        </p>
      </main>
    </div>
  )
}
