import { useEffect, useState } from 'react'
import {
Routes,
Route,
useLocation,
Navigate,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetails from './pages/CourseDetails'
import About from './pages/About'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import Checkout from './pages/Checkout'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import LearnCourse from './pages/LearnCourse'
import AdminCourses from './pages/AdminCourses'
import AdminStudents from './pages/AdminStudents'
import AdminEnrollments from './pages/AdminEnrollments'
import AdminCourseBuilder from './pages/AdminCourseBuilder'
import AdminQuizBuilder from './pages/AdminQuizBuilder'
import AdminQuizAnalytics from './pages/AdminQuizAnalytics'
import AdminCertificates from './pages/AdminCertificates'
import VerifyCertificate from './pages/VerifyCertificate'
import AdminNotifications from './pages/AdminNotifications'
import AdminCoupons from './pages/AdminCoupons'
import AdminChangePassword from './pages/AdminChangePassword'

import { supabase } from './lib/supabaseClient'

function AuthRoute({ children, requireAuth = false, allowedRole = null }) {
const [user, setUser] = useState(null)
const [role, setRole] = useState(null)
const [loading, setLoading] = useState(true)

useEffect(() => {
let mounted = true

async function loadSession(session = null) {
  const currentSession = session
    ? session
    : (await supabase.auth.getSession()).data.session

  const currentUser = currentSession?.user ?? null

  if (!mounted) return

  setUser(currentUser)

  if (currentUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', currentUser.id)
      .maybeSingle()

    if (!mounted) return
    setRole(profile?.role ?? null)
  } else {
    setRole(null)
  }

  if (mounted) setLoading(false)
}

loadSession()

const {
  data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
  loadSession(session)
})

return () => {
  mounted = false
  subscription.unsubscribe()
}

}, [])

if (loading) {
return (
<div className="flex min-h-screen items-center justify-center bg-white">
<div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-700" />
</div>
)
}

if (!user && requireAuth) {
return <Navigate to="/login" replace />
}

if (user && !requireAuth) {
if (role === 'admin') return <Navigate to="/admin" replace />
if (role === 'student') return <Navigate to="/dashboard" replace />
return <Navigate to="/" replace />
}

if (requireAuth && allowedRole && role !== allowedRole) {
if (role === 'admin') return <Navigate to="/admin" replace />
if (role === 'student') return <Navigate to="/dashboard" replace />
return <Navigate to="/" replace />
}

if (requireAuth && !allowedRole && role !== 'student') {
if (role === 'admin') return <Navigate to="/admin" replace />
return <Navigate to="/" replace />
}

return children
}

function App() {
const location = useLocation()

// Dynamic browser tab title
useEffect(() => {
const path = location.pathname

let pageName = 'Home'

if (path === '/') pageName = 'Home'
else if (path === '/courses') pageName = 'Courses'
else if (path.startsWith('/courses/')) pageName = 'Course Details'
else if (path === '/about') pageName = 'About Us'
else if (path === '/contact') pageName = 'Contact'
else if (path === '/login') pageName = 'Login'
else if (path === '/register') pageName = 'Register'
else if (path === '/dashboard') pageName = 'Dashboard'
else if (path === '/admin') pageName = 'Admin Dashboard'
else if (path.startsWith('/admin/courses')) pageName = 'Manage Courses'
else if (path === '/admin/students') pageName = 'Students'
else if (path === '/admin/enrollments') pageName = 'Enrollments'
else if (path === '/admin/course-builder') pageName = 'Course Builder'
else if (path === '/admin/quiz-builder') pageName = 'Quiz Builder'
else if (path === '/admin/quiz-analytics') pageName = 'Quiz Analytics'
else if (path === '/admin/certificates') pageName = 'Certificates'
else if (path === '/admin/notifications') pageName = 'Notifications'
else if (path === '/admin/coupons') pageName = 'Coupons'
else if (path.startsWith('/learn/')) pageName = 'Learning'
else if (path === '/checkout') pageName = 'Checkout'
else if (path === '/forgot-password') pageName = 'Forgot Password'
else if (path === '/reset-password') pageName = 'Reset Password'
else if (path === '/verify-certificate') pageName = 'Verify Certificate'
else if (path === '/admin/change-password') pageName = 'Change Password'
else if (path === '*') pageName = 'Page Not Found'

document.title = `EduSphere | ${pageName}`

}, [location.pathname])

const isStudentArea =
location.pathname.startsWith('/dashboard') ||
location.pathname.startsWith('/learn/')

const isAdminArea = location.pathname.startsWith('/admin')

const isVerificationPage =
location.pathname === '/verify-certificate'

const hideLayout =
isStudentArea || isAdminArea || isVerificationPage

return (
<>
{!hideLayout && <Navbar />}

  <Routes>
    <Route path="/" element={<Home />} />

    <Route path="/courses" element={<Courses />} />
    <Route path="/courses/:id" element={<CourseDetails />} />

    <Route path="/about" element={<About />} />
    <Route path="/contact" element={<Contact />} />

    <Route
      path="/login"
      element={
        <AuthRoute>
          <Login />
        </AuthRoute>
      }
    />

    <Route
      path="/register"
      element={
        <AuthRoute>
          <Register />
        </AuthRoute>
      }
    />

    <Route
      path="/dashboard"
      element={
        <AuthRoute requireAuth>
          <Dashboard />
        </AuthRoute>
      }
    />

    <Route
      path="/admin"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminDashboard />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/courses"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminCourses />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/students"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminStudents />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/enrollments"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminEnrollments />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/course-builder"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminCourseBuilder />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/quiz-builder"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminQuizBuilder />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/quiz-analytics"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminQuizAnalytics />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/certificates"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminCertificates />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/notifications"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminNotifications />
        </AuthRoute>
      }
    />

    <Route
      path="/admin/coupons"
      element={
        <AuthRoute requireAuth allowedRole="admin">
          <AdminCoupons />
        </AuthRoute>
      }
    />

    <Route
  path="/admin/change-password"
  element={
    <AuthRoute requireAuth allowedRole="admin">
      <AdminChangePassword />
    </AuthRoute>
  }
/>

    <Route
      path="/learn/:courseId"
      element={
        <AuthRoute requireAuth>
          <LearnCourse />
        </AuthRoute>
      }
    />

    <Route path="/checkout" element={<Checkout />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route path="/reset-password" element={<ResetPassword />} />

    <Route
      path="/verify-certificate"
      element={<VerifyCertificate />}
    />

    <Route
      path="*"
      element={
        <div className="flex min-h-[60vh] flex-col items-center justify-center">
          <h1 className="text-5xl font-extrabold">404</h1>
          <p className="mt-3 text-slate-500">Page Not Found</p>
        </div>
      }
    />
  </Routes>

  {!hideLayout && <Footer />}
</>

)
}

export default App