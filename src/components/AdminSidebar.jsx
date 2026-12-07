
import { Link, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardList,
  Layers3,
  LogOut,
  ShieldCheck,
  X,
  CircleHelp,
  BarChart3,
  Award,
  Bell,
  TicketPercent,
  KeyRound,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

export default function AdminSidebar({
  active = 'dashboard',
  mobileMenu = false,
  setMobileMenu = () => {},
}) {
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const links = [
    {
      label: 'Dashboard',
      path: '/admin',
      key: 'dashboard',
      icon: LayoutDashboard,
    },
    {
      label: 'Courses',
      path: '/admin/courses',
      key: 'courses',
      icon: BookOpen,
    },
    {
      label: 'Content Builder',
      path: '/admin/course-builder',
      key: 'builder',
      icon: Layers3,
    },
    {
      label: 'Quiz Builder',
      path: '/admin/quiz-builder',
      key: 'quiz',
      icon: CircleHelp,
    },
    {
      label: 'Quiz Analytics',
      path: '/admin/quiz-analytics',
      key: 'analytics',
      icon: BarChart3,
    },
    {
      label: 'Students',
      path: '/admin/students',
      key: 'students',
      icon: Users,
    },
    {
      label: 'Enrollments',
      path: '/admin/enrollments',
      key: 'enrollments',
      icon: ClipboardList,
    },
    {
      label: 'Certificates',
      path: '/admin/certificates',
      key: 'certificates',
      icon: Award,
    },
    {
      label: 'Coupons',
      path: '/admin/coupons',
      key: 'coupons',
      icon: TicketPercent,
    },
    {
      label: 'Notifications',
      path: '/admin/notifications',
      key: 'notifications',
      icon: Bell,
    },
    {
      label: 'Change Password',
      path: '/admin/change-password',
      key: 'password',
      icon: KeyRound,
    },
  ]

  return (
    <>
      {mobileMenu && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white p-6 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu
            ? 'translate-x-0'
            : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={25} />
            </div>

            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                EduSphere
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Administration
              </p>
            </div>
          </Link>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-1 overflow-y-auto">
          {links.map((item) => {
            const Icon = item.icon
            const isActive = active === item.key

            return (
              <Link
                key={item.key}
                to={item.path}
                onClick={() => setMobileMenu(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto border-t border-slate-200 pt-6">
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
              <ShieldCheck size={20} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-800">
                Administrator
              </p>
              <p className="text-xs text-slate-500">
                Secure access
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
