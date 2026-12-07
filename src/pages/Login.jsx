import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GraduationCap, Mail, Lock, Eye, EyeOff,
  ArrowRight, ShieldCheck
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function Login() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email.trim(),
        password: form.password,
      })

      if (error) throw error

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) throw profileError

      if (!profile) {
        setError('Your profile was not found. Please contact support.')
        await supabase.auth.signOut()
        return
      }

      if (profile.role === 'student') {
        navigate('/dashboard', { replace: true })
      } else if (profile.role === 'admin') {
        setMessage('Admin account verified. Admin dashboard will be available soon.')
      } else if (profile.role === 'instructor') {
        setMessage('Instructor account verified. Instructor dashboard will be available soon.')
      } else {
        setError('Your account role is not recognized.')
        await supabase.auth.signOut()
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full pl-11 pr-11 py-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition'

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:py-10 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

        {/* Left Information Section */}
        <div className="hidden lg:block">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-5">
            <GraduationCap size={17} />
            Welcome Back to EduSphere
          </div>

          <h1 className="text-4xl xl:text-[42px] font-extrabold text-indigo-950 leading-tight">
            Continue Your
            <span className="block text-indigo-600 mt-1">
              Learning Journey
            </span>
          </h1>

          <p className="text-slate-500 text-sm mt-4 max-w-md leading-7">
            Sign in to access your courses, track your progress
            and continue learning with EduSphere.
          </p>

          <div className="mt-8 space-y-4">
            {[
              {
                title: 'Secure Login',
                desc: 'Your account is protected with secure authentication.',
              },
              {
                title: 'Your Learning Dashboard',
                desc: 'Access your enrolled courses and learning progress.',
              },
              {
                title: 'Learn Anywhere',
                desc: 'Continue your learning journey whenever you want.',
              },
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-indigo-950">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <div className="w-full max-w-sm mx-auto">
          <div className="text-center mb-6">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                <GraduationCap size={24} />
              </div>
              <span className="text-xl font-extrabold text-indigo-950">
                Edu<span className="text-indigo-600">Sphere</span>
              </span>
            </Link>

            <h2 className="text-2xl font-extrabold text-indigo-950">
              Welcome Back
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              Sign in to your EduSphere account.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-lg shadow-indigo-100/40"
          >
            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end mb-5">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Forgot Password?
              </Link>
            </div>

            {error && (
              <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-xs">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold py-3 rounded-xl transition shadow-md shadow-indigo-200"
            >
              {loading ? 'Signing In...' : 'Sign In'}
              {!loading && <ArrowRight size={17} />}
            </button>

            <p className="text-center text-xs text-slate-500 mt-5">
              Don't have an account?{' '}
              <Link to="/register" className="text-indigo-600 font-bold hover:underline">
                Create Account
              </Link>
            </p>
          </form>

          <Link to="/" className="block text-center text-xs text-slate-400 mt-5 hover:text-indigo-600">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login