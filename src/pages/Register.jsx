import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GraduationCap, User, Mail, Phone, Lock, Eye, EyeOff,
  ArrowRight, ShieldCheck, MessageCircle
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

function Register() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    whatsappConsent: false,
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: {
            full_name: form.name.trim(),
            phone: form.phone.trim(),
            whatsapp_consent: form.whatsappConsent,
          },
        },
      })

      if (error) throw error

      if (data.session) {
        navigate('/dashboard', { replace: true })
      } else {
        setMessage(
          'Account created! Please check your email and verify your account before signing in.'
        )
      }

      setForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        whatsappConsent: false,
      })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full pl-11 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition'

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:py-8 flex items-center">
      <div className="max-w-5xl w-full mx-auto grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

        {/* Left Information Section */}
        <div className="hidden lg:block">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-5">
            <GraduationCap size={17} />
            Start Your Learning Journey
          </div>

          <h1 className="text-4xl xl:text-[42px] font-extrabold text-indigo-950 leading-tight">
            Create Your
            <span className="block text-indigo-600 mt-1">
              EduSphere Account
            </span>
          </h1>

          <p className="text-slate-500 text-sm mt-4 max-w-md leading-7">
            Join EduSphere, discover courses, develop new skills
            and move closer to your goals.
          </p>

          <div className="mt-8 space-y-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Secure Account',
                desc: 'Your account information stays protected.',
              },
              {
                icon: MessageCircle,
                title: 'WhatsApp Updates',
                desc: 'Choose whether to receive account-related updates.',
              },
              {
                icon: GraduationCap,
                title: 'Learn at Your Pace',
                desc: 'Access your learning dashboard and courses.',
              },
            ].map((item, index) => {
              const Icon = item.icon

              return (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Icon size={20} />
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
              )
            })}
          </div>
        </div>

        {/* Registration Form */}
        <div className="w-full max-w-sm mx-auto">
          <div className="text-center mb-5">
            <Link to="/" className="inline-flex items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                <GraduationCap size={24} />
              </div>
              <span className="text-xl font-extrabold text-indigo-950">
                Edu<span className="text-indigo-600">Sphere</span>
              </span>
            </Link>

            <h2 className="text-2xl font-extrabold text-indigo-950">
              Create Account
            </h2>
            <p className="text-slate-500 text-xs mt-1">
              Fill in your details to get started.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-lg shadow-indigo-100/40"
          >
            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                WhatsApp Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  minLength={10}
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Include your country code.
              </p>
            </div>

            <div className="mb-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className="w-full pl-11 pr-11 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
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

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Confirm your password"
                  className="w-full pl-11 pr-11 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3 bg-green-50 border border-green-100 rounded-xl mb-4 cursor-pointer">
              <input
                type="checkbox"
                name="whatsappConsent"
                checked={form.whatsappConsent}
                onChange={handleChange}
                className="mt-0.5 accent-green-600"
              />
              <span className="text-xs text-slate-600 leading-5">
                <span className="font-semibold text-green-800">
                  <MessageCircle size={14} className="inline mr-1" />
                  WhatsApp Notifications
                </span>
                <br />
                I agree to receive account-related updates on this WhatsApp number.
              </span>
            </label>

            {error && (
              <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-3 p-3 rounded-xl bg-green-50 border border-green-100 text-green-700 text-xs">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold py-3 rounded-xl transition shadow-md shadow-indigo-200"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight size={17} />}
            </button>

            <p className="text-center text-xs text-slate-500 mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-600 font-bold hover:underline">
                Sign In
              </Link>
            </p>
          </form>

          <Link to="/" className="block text-center text-xs text-slate-400 mt-4 hover:text-indigo-600">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register