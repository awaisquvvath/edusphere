
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import AdminSidebar from '../components/AdminSidebar'
import {
  KeyRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Menu,
  Loader2,
} from 'lucide-react'

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
  placeholder,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}

export default function AdminChangePassword() {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  function togglePassword(field) {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({
        type: 'error',
        text: 'Please fill in all password fields.',
      })
      return
    }

    if (newPassword.length < 8) {
      setMessage({
        type: 'error',
        text: 'New password must contain at least 8 characters.',
      })
      return
    }

    if (newPassword !== confirmPassword) {
      setMessage({
        type: 'error',
        text: 'New passwords do not match.',
      })
      return
    }

    if (currentPassword === newPassword) {
      setMessage({
        type: 'error',
        text: 'New password must be different from your current password.',
      })
      return
    }

    setLoading(true)

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user?.email) {
        throw new Error('Unable to verify your account. Please log in again.')
      }

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        })

      if (loginError) {
        throw new Error('Your current password is incorrect.')
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          password: newPassword,
        })

      if (updateError) throw updateError

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')

      setMessage({
        type: 'success',
        text: 'Your password has been changed successfully!',
      })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        active="password"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Change Password
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your administrator account security
              </p>
            </div>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ShieldCheck size={21} />
          </div>
        </header>

        <div className="mx-auto max-w-3xl p-5 sm:p-8">
          <div className="mb-7 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <KeyRound size={23} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Keep your account secure
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Choose a strong password that you haven't used before.
                  Your current password will be verified before the change.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">
                Update your password
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter your current password and choose a new one.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              <PasswordField
                label="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                visible={showPasswords.current}
                onToggle={() => togglePassword('current')}
                placeholder="Enter current password"
              />

              <div className="border-t border-slate-100" />

              <PasswordField
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                visible={showPasswords.new}
                onToggle={() => togglePassword('new')}
                placeholder="Enter new password"
              />

              <p className="text-xs text-slate-500">
                Password must contain at least 8 characters. A combination
                of letters, numbers and symbols is recommended.
              </p>

              <PasswordField
                label="Confirm New Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                visible={showPasswords.confirm}
                onToggle={() => togglePassword('confirm')}
                placeholder="Re-enter new password"
              />

              {message.text && (
                <div
                  role="alert"
                  className={`flex items-start gap-3 rounded-xl p-4 text-sm ${
                    message.type === 'success'
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {message.type === 'success' ? (
                    <CheckCircle2 size={19} className="shrink-0" />
                  ) : (
                    <AlertCircle size={19} className="shrink-0" />
                  )}
                  <p>{message.text}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  <>
                    <KeyRound size={18} />
                    Change Password
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Your password is securely updated through Supabase Authentication.
          </p>
        </div>
      </main>
    </div>
  )
}
