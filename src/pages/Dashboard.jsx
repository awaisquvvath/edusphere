import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Award,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
  UserCircle,
  Target,
  Play,
  ShieldCheck,
  Trash2,
  CircleHelp,
  User,
  Mail,
  Phone,
  Save,
  Trophy,
  BookMarked,
  Activity,
  ChevronDown,
  Check,
  AlertCircle,
  FileText,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const menuGroups = [
  {
    title: 'LEARNING',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'my-courses', label: 'My Courses', icon: BookOpen },
      { id: 'quiz-results', label: 'Quiz Results', icon: Target },
      { id: 'certificates', label: 'Certificates', icon: Award },
      { id: 'activity', label: 'Activity', icon: Activity },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      { id: 'profile', label: 'My Profile', icon: UserCircle },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
]

const formatDate = (date) => {
  if (!date) return 'Recently'
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return 'Recently'

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatDateTime = (date) => {
  if (!date) return 'Recently'

  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return 'Recently'

  return parsed.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const getProgress = (value) => {
  const number = Number(value) || 0
  return Math.min(100, Math.max(0, number))
}

const getScorePercentage = (score, total) => {
  const maximum = Number(total) || 0
  if (maximum <= 0) return 0

  return Math.min(100, Math.max(0, (Number(score || 0) / maximum) * 100))
}

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])

// ---------------------------------------------------------------------------
// Certificate settings (signer + signature are fixed for every certificate)
// ---------------------------------------------------------------------------
const CERT_SIGNER_NAME = 'Awais Raza'
const CERT_SIGNER_TITLE = 'Head, EduSphere'
// Signature is drawn as inline SVG (not an <img>), so it can never be blocked by a site's image policy.
const CERT_SIGNATURE_PATH =
  'M427 164C427 162 432 156 423 165C414 174 383 209 374 220C365 231 369 228 368 231C366 234 367 236 368 237C368 238 369 240 370 240C370 240 370 243 372 240C375 237 374 234 383 223C392 212 420 182 427 172C435 163 428 165 427 164ZM509 121C508 120 517 109 507 120C497 132 459 177 448 191C437 205 443 202 442 205C440 208 441 210 442 211C442 212 443 214 444 214C444 214 445 217 446 214C448 211 445 211 455 197C466 182 500 140 508 128C517 115 509 122 509 121ZM556 14C553 10 553 11 552 10C550 9 549 8 547 8C545 8 541 9 539 10C536 11 534 12 532 14C529 16 528 17 525 21C522 24 519 28 515 35C512 42 506 57 504 61C502 65 501 64 502 60C504 55 509 39 510 34C512 28 510 30 510 29C509 28 509 23 507 28C505 32 501 52 497 57C493 62 487 56 484 56C481 57 480 58 478 58C476 59 475 60 472 62C470 64 468 66 466 70C463 74 460 82 458 88C457 94 459 103 456 106C453 108 444 104 440 104C435 103 430 103 428 104C425 106 424 108 422 112C420 115 419 122 417 126C415 129 413 132 411 133C409 134 408 133 405 132C402 132 392 132 392 127C393 122 407 110 410 106C413 101 412 103 412 100C412 98 412 94 411 92C410 90 410 88 406 88C404 88 401 87 393 90C384 94 367 104 357 111C347 118 337 128 332 133C326 139 326 140 323 144C321 148 318 152 316 156C314 160 313 165 312 169C311 173 314 177 311 180C307 184 298 189 290 192C282 196 269 200 261 202C253 205 250 205 241 206C231 207 212 208 204 210C196 211 200 211 196 216C192 221 183 233 179 237C174 242 174 241 169 242C165 244 156 244 152 245C148 246 147 246 144 247C142 249 139 250 136 253C134 256 138 276 130 263C121 250 97 194 87 175C77 155 74 152 69 145C64 137 62 135 58 130C53 126 48 122 44 120C41 117 39 117 36 116C34 116 32 116 30 116C28 117 25 118 23 120C21 122 19 124 17 128C16 131 15 132 13 139C11 146 8 160 8 169C8 178 9 188 10 196C11 203 14 210 15 214C17 219 19 223 20 224C21 226 23 226 24 225C24 224 26 221 26 218C25 215 22 210 20 204C18 199 16 191 15 186C14 181 14 178 14 173C14 168 14 163 16 156C17 150 21 139 23 134C25 130 26 131 28 130C30 129 32 129 34 130C37 130 40 131 43 132C45 134 45 132 50 137C55 142 65 153 73 165C81 177 88 192 97 210C106 228 122 260 126 274C131 288 125 290 124 293C124 297 125 295 123 294C122 293 119 292 115 289C110 285 100 275 96 272C93 269 94 270 92 270C91 270 89 270 88 272C87 273 87 275 86 278C86 280 85 279 87 286C89 292 95 309 97 314C99 320 100 322 98 320C95 318 86 306 82 302C78 297 78 297 75 296C73 294 69 292 66 291C64 290 62 290 60 290C58 291 56 292 54 294C52 295 51 297 49 300C48 302 47 302 46 308C45 313 45 325 46 334C47 343 49 350 53 360C57 371 66 388 70 397C75 406 77 409 80 414C83 419 84 421 89 426C94 430 101 438 107 442C113 446 122 449 126 450C130 452 129 451 132 450C134 450 137 449 140 446C143 443 147 438 149 433C151 428 152 423 153 417C154 412 154 412 154 401C154 391 154 369 152 355C151 341 149 330 146 316C143 303 135 284 134 276C132 269 134 271 136 269C137 267 139 265 142 263C144 261 146 260 150 258C154 257 162 257 167 256C171 255 174 254 177 252C180 250 181 250 184 246C188 243 193 234 196 230C200 226 195 226 204 224C213 221 239 219 250 217C260 216 259 215 266 213C273 211 282 208 290 204C297 201 308 193 312 191C317 190 316 195 317 196C319 198 321 198 323 199C324 200 325 200 327 199C329 199 333 197 336 196C338 195 340 194 343 191C346 188 348 187 353 180C358 172 368 152 372 145C376 138 376 140 378 139C381 138 383 138 387 139C392 140 402 145 406 146C410 148 410 148 412 146C414 145 417 142 420 138C422 134 424 127 426 123C428 120 427 118 430 117C434 116 443 117 447 117C451 118 454 119 456 120C457 121 456 118 457 122C458 126 460 138 461 142C462 145 462 144 463 144C464 145 465 145 466 145C466 144 468 143 468 140C468 138 468 133 468 129C468 126 467 122 466 119C465 116 463 114 462 112C462 110 462 110 462 106C462 102 464 93 465 89C466 84 468 82 470 78C473 75 477 72 480 70C484 69 491 66 492 70C494 73 490 85 490 89C490 93 491 93 492 94C493 96 494 96 495 95C496 95 497 94 497 91C498 87 498 77 499 74C500 70 500 72 501 72C501 73 502 71 502 74C502 77 501 86 501 91C501 96 503 102 504 105C506 109 508 112 510 113C511 115 512 114 513 114C514 114 515 114 516 113C518 112 519 110 520 108C520 105 521 102 521 97C520 93 519 85 517 80C515 75 510 72 510 68C510 64 511 61 514 55C517 49 524 36 528 31C531 26 532 27 534 25C537 23 540 22 542 21C545 21 549 22 552 23C554 25 555 27 558 30C561 33 565 41 567 43C569 45 569 44 569 43C570 43 571 41 571 39C571 38 573 38 570 34C568 30 560 18 556 14ZM95 286C96 281 108 297 112 301C117 304 121 306 123 308C126 309 125 308 126 308C127 307 128 307 129 305C130 302 130 288 132 292C134 295 139 312 142 324C145 336 147 352 148 362C149 373 149 380 149 388C149 396 149 402 148 409C147 416 144 425 142 430C140 434 139 433 137 434C135 436 133 437 130 437C128 438 127 438 123 436C119 435 113 433 107 429C101 425 93 417 88 411C84 406 82 402 78 396C74 389 69 379 66 372C62 365 60 360 58 354C56 348 54 342 53 337C52 332 51 327 51 323C51 319 51 315 52 312C53 310 54 308 56 306C58 304 61 303 64 304C67 304 69 303 76 310C83 316 99 338 105 343C110 349 107 343 108 342C108 341 109 339 109 336C109 334 111 335 108 327C106 319 95 290 95 286ZM355 160C360 157 352 166 350 170C347 173 341 179 338 181C335 184 331 185 329 186C326 186 318 189 322 185C327 181 351 163 355 160ZM401 102C399 105 392 114 388 118C385 122 383 123 381 125C378 127 376 126 373 128C371 130 373 132 366 138C360 144 341 160 333 166C325 172 322 174 319 175C317 177 317 177 318 175C318 173 320 166 322 162C323 158 324 156 328 151C333 146 340 137 348 130C355 124 365 118 372 113C380 109 388 105 393 104C397 102 397 102 399 102C400 102 403 100 401 102ZM508 82C509 81 512 89 513 92C514 95 514 100 514 101C513 102 512 100 511 99C510 98 508 96 508 93C508 90 507 82 508 82ZM391 8C391 9 390 12 390 13C390 14 392 15 392 15C393 14 394 11 394 10C393 8 392 7 391 8Z'

const buildCertificateHtml = ({ student, course, number, date }) => {
  const nameSize = student.length > 34 ? 42 : student.length > 26 ? 52 : student.length > 20 ? 60 : 68
  const courseSize = course.length > 60 ? 20 : course.length > 40 ? 24 : 28

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>EduSphere Certificate - ${student}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=Cinzel:wght@600;700&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=Pinyon+Script&display=swap">
<style>
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body { background: #e5e7eb; display: flex; justify-content: center; padding: 16px; }
  .cert { position: relative; width: 1123px; height: 794px; flex-shrink: 0; overflow: hidden; background: #fcfaf4; font-family: 'EB Garamond', Georgia, serif; color: #1d1654; }
  .bg { position: absolute; left: 0; top: 0; }
  .content { position: absolute; left: 0; top: 0; width: 1123px; height: 794px; padding: 80px 150px 72px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; text-align: center; }
  .brand { font-family: Cinzel, Georgia, serif; font-weight: 700; font-size: 24px; letter-spacing: 9px; color: #3b1b6e; }
  .title { margin: 0; font-family: 'Cinzel Decorative', Cinzel, Georgia, serif; font-weight: 700; font-size: 54px; line-height: 1.15; }
  .subtitle { font-family: Cinzel, Georgia, serif; font-weight: 600; font-size: 19px; letter-spacing: 7px; color: #765a1e; }
  .lead { font-size: 19px; font-style: italic; }
  .student { min-width: 580px; max-width: 800px; padding: 0 20px; border-bottom: 1px solid #a8843a; font-family: 'Pinyon Script', cursive; line-height: 1.25; color: #3b1b6e; }
  .course { font-family: Cinzel, Georgia, serif; font-weight: 700; line-height: 1.3; max-width: 780px; }
  .row { width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; align-items: end; }
  .col { display: flex; flex-direction: column; align-items: center; gap: 3px; }
  .slot { height: 42px; display: flex; align-items: flex-end; justify-content: center; }
  .line { width: 200px; height: 1px; background: #1d1654; }
  .strong { font-size: 17px; font-weight: 600; }
  .small { font-size: 15px; }
  .sig { display: block; margin-bottom: 2px; }
  @media print {
    html, body { width: 1122px; height: 793px; overflow: hidden; }
    body { display: block; padding: 0; background: #fff; }
  }
</style>
</head>
<body>
<div class="cert" id="cert">
  <svg class="bg" width="1123" height="794" viewBox="0 0 1123 794" aria-hidden="true">
    <defs>
      <linearGradient id="royal" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#14206b"/><stop offset="0.5" stop-color="#3b1b6e"/><stop offset="1" stop-color="#14206b"/>
      </linearGradient>
      <pattern id="lace" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="11" r="9" fill="none" stroke="#d4b266" stroke-width="0.8"/>
        <circle cx="0" cy="0" r="9" fill="none" stroke="#d4b266" stroke-width="0.8"/>
        <circle cx="22" cy="22" r="9" fill="none" stroke="#d4b266" stroke-width="0.8"/>
        <circle cx="11" cy="11" r="2" fill="#d4b266"/>
      </pattern>
      <g id="corner">
        <path d="M0 0 H112 C 90 8, 74 18, 66 34 C 84 28, 100 34, 100 48 C 100 60, 84 62, 82 52 M0 0 V112 C 8 90, 18 74, 34 66 C 28 84, 34 100, 48 100 C 60 100, 62 84, 52 82" fill="none" stroke="#a8843a" stroke-width="2"/>
        <path d="M8 8 C 40 14, 56 28, 58 58 C 28 56, 14 40, 8 8 Z" fill="#a8843a"/>
        <circle cx="66" cy="66" r="5" fill="#3b1b6e"/>
      </g>
    </defs>
    <path d="M0 0 H1123 V794 H0 Z M44 44 V750 H1079 V44 Z" fill="url(#royal)" fill-rule="evenodd"/>
    <path d="M8 8 H1115 V786 H8 Z M36 36 V758 H1087 V36 Z" fill="url(#lace)" fill-rule="evenodd"/>
    <rect x="8" y="8" width="1107" height="778" fill="none" stroke="#d4b266" stroke-width="2"/>
    <rect x="38" y="38" width="1047" height="718" fill="none" stroke="#d4b266" stroke-width="3"/>
    <rect x="54" y="54" width="1015" height="686" fill="none" stroke="#a8843a" stroke-width="1.5"/>
    <rect x="60" y="60" width="1003" height="674" fill="none" stroke="#3b1b6e" stroke-width="0.5"/>
    <use href="#corner" transform="translate(64 64)"/>
    <use href="#corner" transform="translate(1059 64) scale(-1 1)"/>
    <use href="#corner" transform="translate(64 730) scale(1 -1)"/>
    <use href="#corner" transform="translate(1059 730) scale(-1 -1)"/>
  </svg>

  <div class="content">
    <div class="brand">EDUSPHERE</div>

    <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
      <h1 class="title">Certificate</h1>
      <div class="subtitle">OF COMPLETION</div>
    </div>

    <div style="display:flex;flex-direction:column;align-items:center;gap:2px">
      <div class="lead">This is to proudly certify that</div>
      <div class="student" style="font-size:${nameSize}px">${student}</div>
    </div>

    <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
      <div style="font-size:18px">has successfully completed the course</div>
      <div class="course" style="font-size:${courseSize}px">${course}</div>
    </div>

    <div class="row">
      <div class="col">
        <div class="slot" style="font-size:19px;font-weight:600">${date}</div>
        <div class="line"></div>
        <div class="strong">Date of Issue</div>
        <div class="small">&nbsp;</div>
      </div>
      <div style="display:flex;justify-content:center">
        <svg width="108" height="124" viewBox="0 0 108 124" role="img" aria-label="EduSphere seal">
          <path d="M32 80 L22 122 L40 112 L52 123 L56 90 Z" fill="#14206b"/>
          <path d="M76 80 L86 122 L68 112 L56 123 L52 90 Z" fill="#3b1b6e"/>
          <circle cx="54" cy="54" r="52" fill="#a8843a"/>
          <circle cx="54" cy="54" r="46" fill="none" stroke="#fbf0cf" stroke-width="3" stroke-dasharray="2 4"/>
          <circle cx="54" cy="54" r="38" fill="#3b1b6e" stroke="#e6ca85" stroke-width="2"/>
          <text x="54" y="63" text-anchor="middle" fill="#f5e3ad" font-family="Cinzel, serif" font-size="27" font-weight="700">ES</text>
        </svg>
      </div>
      <div class="col">
        <div class="slot"><svg class="sig" width="116" height="92" viewBox="0 0 579 458" role="img" aria-label="${CERT_SIGNER_NAME} signature"><path fill="#14163c" fill-rule="evenodd" d="${CERT_SIGNATURE_PATH}"/></svg></div>
        <div class="line"></div>
        <div class="strong">${CERT_SIGNER_NAME}</div>
        <div class="small">${CERT_SIGNER_TITLE}</div>
      </div>
    </div>

    <div style="font-size:14px">Certificate No: ${number}</div>
  </div>
</div>

<script>
  (function () {
    var cert = document.getElementById('cert');
    function fit() {
      var s = Math.min(1, (window.innerWidth - 32) / 1123);
      cert.style.zoom = s;
    }
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('beforeprint', function () { cert.style.zoom = 1; });
    window.addEventListener('afterprint', fit);
    function ready() {
      var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      fonts.then(function () { setTimeout(function () { window.print(); }, 400); });
    }
    if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  })();
</script>
</body>
</html>`
}

function Dashboard() {
  const navigate = useNavigate()

  const [activeSection, setActiveSection] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  const [profileName, setProfileName] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [profilePhone, setProfilePhone] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [settingsMessage, setSettingsMessage] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const [courses, setCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [deletingCourse, setDeletingCourse] = useState(null)
  const [coursesError, setCoursesError] = useState('')
  const [completedLessons, setCompletedLessons] = useState(0)

  const [quizAttempts, setQuizAttempts] = useState([])
  const [lessonTitles, setLessonTitles] = useState({})
  const [quizLoading, setQuizLoading] = useState(true)
  const [quizError, setQuizError] = useState('')

  const [activityItems, setActivityItems] = useState([])
  const [activityLoading, setActivityLoading] = useState(true)
  const [activityError, setActivityError] = useState('')

  const [certificates, setCertificates] = useState([])
  const [certificateLoading, setCertificateLoading] = useState(true)
  const [certificateError, setCertificateError] = useState('')
  const [generatingCertificate, setGeneratingCertificate] = useState(null)

  const [emailNotifications, setEmailNotifications] = useState(() => {
    try {
      return localStorage.getItem('edu_notifications') !== 'false'
    } catch {
      return true
    }
  })

  const [notificationItems, setNotificationItems] = useState([])
  const [notificationLoading, setNotificationLoading] = useState(true)
  const [notificationError, setNotificationError] = useState('')
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [notificationActionLoading, setNotificationActionLoading] = useState(false)

  const [userId, setUserId] = useState(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setCoursesLoading(true)
    setQuizLoading(true)
    setActivityLoading(true)
    setCertificateLoading(true)
    setNotificationLoading(true)

    setProfileError('')
    setCoursesError('')
    setQuizError('')
    setActivityError('')
    setCertificateError('')
    setNotificationError('')

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()

      if (authError) throw authError

      const user = authData?.user

      if (!user) {
        navigate('/login')
        return
      }

      setUserId(user.id)
      setProfileEmail(user.email || '')

      const [
        profileResult,
        enrollmentResult,
        lessonCountResult,
        quizResult,
        certificateResult,
        notificationResult,
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, phone')
          .eq('id', user.id)
          .maybeSingle(),

        supabase
          .from('enrollments')
          .select('id, course_id, title, category, instructor, progress, enrolled_at')
          .eq('user_id', user.id)
          .order('enrolled_at', { ascending: false }),

        supabase
          .from('lesson_progress')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('completed', true),

        supabase
          .from('quiz_attempts')
          .select('id, course_id, lesson_id, score, total_questions, attempted_at')
          .eq('user_id', user.id)
          .order('attempted_at', { ascending: false })
          .limit(50),

        supabase
          .from('certificates')
          .select('id, user_id, course_id, certificate_number, student_name, course_title, issued_at')
          .eq('user_id', user.id)
          .order('issued_at', { ascending: false }),

        supabase
          .from('notifications')
          .select('id, title, message, type, is_read, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(30),
      ])

      if (profileResult.error) {
        setProfileError(profileResult.error.message)
      } else {
        setProfileName(profileResult.data?.full_name || '')
        setProfilePhone(profileResult.data?.phone || '')
      }

      if (enrollmentResult.error) {
        setCoursesError(enrollmentResult.error.message)
        setCourses([])
      } else {
        setCourses(enrollmentResult.data || [])
      }

      if (lessonCountResult.error) {
        setCompletedLessons(0)
      } else {
        setCompletedLessons(lessonCountResult.count || 0)
      }

      let attempts = []

      if (quizResult.error) {
        setQuizError(quizResult.error.message)
        setQuizAttempts([])
      } else {
        attempts = quizResult.data || []
        setQuizAttempts(attempts)
      }

      const lessonIds = [
        ...new Set(attempts.map((attempt) => attempt.lesson_id).filter(Boolean)),
      ]

      let titleMap = {}

      if (lessonIds.length > 0) {
        const { data: lessonData, error: lessonError } = await supabase
          .from('course_lessons')
          .select('id, title')
          .in('id', lessonIds)

        if (!lessonError && lessonData) {
          titleMap = Object.fromEntries(
            lessonData.map((lesson) => [lesson.id, lesson.title])
          )
        }
      }

      setLessonTitles(titleMap)

      if (certificateResult.error) {
        setCertificateError(certificateResult.error.message)
        setCertificates([])
      } else {
        setCertificates(certificateResult.data || [])
      }

      if (notificationResult.error) {
        setNotificationError(notificationResult.error.message)
        setNotificationItems([])
      } else {
        setNotificationItems(notificationResult.data || [])
      }

      const { data: lessonActivity, error: activityFetchError } = await supabase
        .from('lesson_progress')
        .select('id, course_id, lesson_id, completed_at')
        .eq('user_id', user.id)
        .eq('completed', true)
        .order('completed_at', { ascending: false })
        .limit(30)

      if (activityFetchError) {
        setActivityError(activityFetchError.message)
      }

      const lessonEvents = (lessonActivity || []).map((item) => ({
        id: `lesson-${item.id}`,
        type: 'lesson',
        course_id: item.course_id,
        lesson_id: item.lesson_id,
        date: item.completed_at,
      }))

      const quizEvents = attempts.map((item) => ({
        id: `quiz-${item.id}`,
        type: 'quiz',
        course_id: item.course_id,
        lesson_id: item.lesson_id,
        score: item.score,
        total_questions: item.total_questions,
        date: item.attempted_at,
      }))

      const combinedActivity = [...lessonEvents, ...quizEvents]
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        .slice(0, 50)

      setActivityItems(combinedActivity)
    } catch (error) {
      console.error('Dashboard loading error:', error)
      setProfileError(error.message || 'Unable to load dashboard.')
    } finally {
      setLoading(false)
      setCoursesLoading(false)
      setQuizLoading(false)
      setActivityLoading(false)
      setCertificateLoading(false)
      setNotificationLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const unreadCount = notificationItems.filter((item) => !item.is_read).length

  const averageProgress = useMemo(() => {
    if (courses.length === 0) return 0

    const total = courses.reduce(
      (sum, course) => sum + getProgress(course.progress),
      0
    )

    return Math.round(total / courses.length)
  }, [courses])

  const completedCourses = courses.filter(
    (course) => getProgress(course.progress) >= 100
  ).length

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []

    const menuResults = menuGroups.flatMap((group) =>
      group.items
        .filter((item) => item.label.toLowerCase().includes(query))
        .map((item) => ({
          id: item.id,
          label: item.label,
          type: 'section',
          icon: item.icon,
        }))
    )

    const courseResults = courses
      .filter((course) => course.title?.toLowerCase().includes(query))
      .map((course) => ({
        id: course.course_id,
        label: course.title,
        type: 'course',
        icon: BookOpen,
      }))

    return [...menuResults, ...courseResults].slice(0, 8)
  }, [searchQuery, courses])

  const navigateTo = (section) => {
    setActiveSection(section)
    setSidebarOpen(false)
    setSearchOpen(false)
    setSearchQuery('')

    window.setTimeout(() => {
      document.getElementById(section)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 100)
  }

  const handleSearchSelect = (result) => {
    if (result.type === 'course') {
      navigate(`/learn/${result.id}`)
      setSearchOpen(false)
      return
    }

    navigateTo(result.id)
  }

  const saveSettings = async () => {
    setSaving(true)
    setSettingsMessage('')
    setProfileError('')

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!authData?.user) throw new Error('Please login again.')

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profileName.trim(),
          phone: profilePhone.trim(),
        })
        .eq('id', authData.user.id)

      if (error) throw error

      try {
        localStorage.setItem('edu_notifications', String(emailNotifications))
      } catch {
        // Local preferences remain usable for this session.
      }

      setSettingsMessage('Your profile and preferences have been saved.')
    } catch (error) {
      setProfileError(error.message || 'Unable to save changes.')
    } finally {
      setSaving(false)
    }
  }

  const changeStudentPassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Your new password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }
    if (!profileEmail) {
      setPasswordError('Please sign in again before changing your password.')
      return
    }

    setPasswordSaving(true)
    try {
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: profileEmail,
        password: currentPassword,
      })
      if (verifyError) throw new Error('Your current password is incorrect.')

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (updateError) throw updateError

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Password updated successfully.')
    } catch (error) {
      setPasswordError(error.message || 'Unable to update password. Please try again.')
    } finally {
      setPasswordSaving(false)
    }
  }

  const removeCourse = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${course.title}" from your courses?`
    )

    if (!confirmed) return

    setDeletingCourse(course.id)
    setCoursesError('')

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()

      if (authError) throw authError
      if (!authData?.user) throw new Error('Please login again.')

      const { error: progressError } = await supabase
        .from('lesson_progress')
        .delete()
        .eq('user_id', authData.user.id)
        .eq('course_id', course.course_id)

      if (progressError) throw progressError

      const { error: enrollmentError } = await supabase
        .from('enrollments')
        .delete()
        .eq('id', course.id)
        .eq('user_id', authData.user.id)

      if (enrollmentError) throw enrollmentError

      setCourses((previous) =>
        previous.filter((item) => item.id !== course.id)
      )
    } catch (error) {
      setCoursesError(error.message || 'Unable to remove course.')
    } finally {
      setDeletingCourse(null)
    }
  }

  const generateCertificate = async (course) => {
    setGeneratingCertificate(course.course_id)
    setCertificateError('')

    try {
      const { data, error } = await supabase.rpc(
        'generate_course_certificate',
        {
          p_course_id: course.course_id,
        }
      )

      if (error) throw error

      const certificate = Array.isArray(data) ? data[0] : data

      if (!certificate) {
        throw new Error('Certificate could not be generated.')
      }

      setCertificates((previous) => {
        const filtered = previous.filter(
          (item) => item.course_id !== certificate.course_id
        )

        return [certificate, ...filtered]
      })
    } catch (error) {
      setCertificateError(error.message || 'Unable to generate certificate.')
    } finally {
      setGeneratingCertificate(null)
    }
  }

  const printCertificate = (certificate) => {
    const printWindow = window.open('', '_blank')

    if (!printWindow) {
      setCertificateError('Please allow pop-ups to print your certificate.')
      return
    }

    printWindow.document.write(
      buildCertificateHtml({
        student: escapeHtml(certificate.student_name || profileName || 'Student'),
        course: escapeHtml(certificate.course_title || 'Course'),
        number: escapeHtml(certificate.certificate_number || 'N/A'),
        date: escapeHtml(formatDate(certificate.issued_at)),
      })
    )

    printWindow.document.close()
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      window.alert(error.message)
      return
    }

    navigate('/login')
  }

  const markNotificationRead = async (notificationId) => {
    if (!userId) return

    setNotificationActionLoading(true)

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', userId)

      if (error) throw error

      setNotificationItems((previous) =>
        previous.map((item) =>
          item.id === notificationId ? { ...item, is_read: true } : item
        )
      )
    } catch (error) {
      setNotificationError(error.message)
    } finally {
      setNotificationActionLoading(false)
    }
  }

  const markAllNotificationsRead = async () => {
    if (!userId || unreadCount === 0) return

    setNotificationActionLoading(true)

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false)

      if (error) throw error

      setNotificationItems((previous) =>
        previous.map((item) => ({ ...item, is_read: true }))
      )
    } catch (error) {
      setNotificationError(error.message)
    } finally {
      setNotificationActionLoading(false)
    }
  }

  const clearNotifications = async () => {
    if (!userId || notificationItems.length === 0) return

    const confirmed = window.confirm('Clear all your notifications?')
    if (!confirmed) return

    setNotificationActionLoading(true)

    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('user_id', userId)

      if (error) throw error

      setNotificationItems([])
    } catch (error) {
      setNotificationError(error.message)
    } finally {
      setNotificationActionLoading(false)
    }
  }

  const getNotificationIcon = (type) => {
    if (type === 'success') return CheckCircle2
    if (type === 'warning') return AlertCircle
    if (type === 'course') return BookOpen
    return Bell
  }

  const getCourseCertificate = (course) =>
    certificates.find((certificate) => certificate.course_id === course.course_id)

  const cardClass =
    'rounded-2xl border border-slate-200 bg-white shadow-sm'

  const sectionHeading = (title, description) => (
    <div className="mb-7">
      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  )

  const EmptyState = ({ icon: Icon = Inbox, title, description, action }) => (
    <div className={`${cardClass} flex flex-col items-center px-6 py-14 text-center`}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>
      {action}
    </div>
  )

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="text-sm font-semibold text-slate-500">
            Loading your learning space...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-compact min-h-screen bg-slate-50 text-slate-800">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[70px] items-center justify-between border-b border-slate-100 px-5">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <GraduationCap size={23} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">
                Edu<span className="text-indigo-600">Sphere</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
                Learning portal
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          {menuGroups.map((group) => (
            <div key={group.title} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-extrabold tracking-[2px] text-slate-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = activeSection === item.id

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                        active
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon
                        size={19}
                        className={active ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}
                      />
                      <span>{item.label}</span>
                      {active && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-indigo-600" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 p-5 text-white">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Sparkles size={20} />
            </div>
            <h3 className="font-bold">Keep learning!</h3>
            <p className="mt-2 text-xs leading-5 text-indigo-100">
              Every lesson takes you one step closer to your goals.
            </p>
            <Link
              to="/courses"
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-white hover:text-indigo-200"
            >
              Explore courses <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <Link
            to="/contact"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
          >
            <CircleHelp size={18} />
            Need Help?
          </Link>

          <Link
            to="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
          >
            <ExternalLink size={18} />
            Back to Website
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-rose-500 transition hover:bg-rose-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen lg:pl-[270px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-[70px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  Student dashboard
                </p>
                <h1 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
                  Welcome, {profileName?.split(' ')[0] || 'Learner'}!
                </h1>
              </div>
            </div>

            <div className="hidden w-full max-w-sm md:block">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value)
                    setSearchOpen(true)
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') setSearchOpen(false)
                    if (event.key === 'Enter' && searchResults[0]) {
                      handleSearchSelect(searchResults[0])
                    }
                  }}
                  placeholder="Search courses, pages..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                {searchOpen && searchQuery.trim() && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                    {searchResults.length > 0 ? (
                      searchResults.map((result) => {
                        const Icon = result.icon

                        return (
                          <button
                            key={`${result.type}-${result.id}`}
                            type="button"
                            onClick={() => handleSearchSelect(result)}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-indigo-50"
                          >
                            <Icon size={17} className="text-indigo-600" />
                            <span className="font-semibold text-slate-700">
                              {result.label}
                            </span>
                          </button>
                        )
                      })
                    ) : (
                      <p className="px-3 py-4 text-center text-sm text-slate-400">
                        No results found.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="relative md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen((previous) => !previous)
                    setSearchQuery('')
                  }}
                  className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
                >
                  <Search size={19} />
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotificationOpen((previous) => !previous)}
                  className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => setNotificationOpen(false)}
                      className="fixed inset-0 z-40 cursor-default"
                    />
                    <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                        <div>
                          <h3 className="font-bold text-slate-900">Notifications</h3>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {unreadCount} unread messages
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          disabled={notificationActionLoading || unreadCount === 0}
                          className="text-xs font-bold text-indigo-600 disabled:opacity-40"
                        >
                          Mark all read
                        </button>
                      </div>

                      <div className="max-h-[350px] overflow-y-auto">
                        {notificationLoading ? (
                          <p className="p-6 text-center text-sm text-slate-400">
                            Loading notifications...
                          </p>
                        ) : notificationItems.length === 0 ? (
                          <div className="p-8 text-center">
                            <Bell className="mx-auto mb-2 text-slate-300" size={28} />
                            <p className="text-sm font-semibold text-slate-600">
                              All caught up!
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              No notifications yet.
                            </p>
                          </div>
                        ) : (
                          notificationItems.map((item) => {
                            const Icon = getNotificationIcon(item.type)

                            return (
                              <div
                                key={item.id}
                                className={`flex gap-3 border-b border-slate-50 px-4 py-3 ${
                                  !item.is_read ? 'bg-indigo-50/50' : ''
                                }`}
                              >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                  <Icon size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-slate-800">
                                    {item.title}
                                  </p>
                                  <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {item.message}
                                  </p>
                                  <p className="mt-1 text-[10px] text-slate-400">
                                    {formatDateTime(item.created_at)}
                                  </p>
                                </div>
                                {!item.is_read && (
                                  <button
                                    type="button"
                                    title="Mark as read"
                                    disabled={notificationActionLoading}
                                    onClick={() => markNotificationRead(item.id)}
                                    className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-600"
                                  />
                                )}
                              </div>
                            )
                          })
                        )}
                      </div>

                      {notificationError && (
                        <p className="px-4 py-2 text-xs text-rose-500">
                          {notificationError}
                        </p>
                      )}

                      {notificationItems.length > 0 && (
                        <button
                          type="button"
                          disabled={notificationActionLoading}
                          onClick={clearNotifications}
                          className="w-full border-t border-slate-100 py-3 text-xs font-bold text-rose-500 hover:bg-rose-50"
                        >
                          Clear all notifications
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-3 transition hover:bg-slate-50"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-sm font-extrabold text-indigo-700">
                  {(profileName || profileEmail || 'S').charAt(0).toUpperCase()}
                </div>
                <span className="hidden max-w-[100px] truncate text-xs font-bold text-slate-700 sm:block">
                  {profileName || 'My Profile'}
                </span>
                <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search courses and pages..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400"
              />
              {searchQuery.trim() && (
                <div className="mt-2 space-y-1">
                  {searchResults.length ? (
                    searchResults.map((result) => {
                      const Icon = result.icon

                      return (
                        <button
                          key={`${result.type}-${result.id}`}
                          type="button"
                          onClick={() => handleSearchSelect(result)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-indigo-50"
                        >
                          <Icon size={16} className="text-indigo-600" />
                          {result.label}
                        </button>
                      )
                    })
                  ) : (
                    <p className="py-3 text-center text-xs text-slate-400">
                      No results found.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </header>

        <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {/* Overview */}
          <section id="overview" className="scroll-mt-28">
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-sm font-bold text-indigo-600">
                  YOUR LEARNING JOURNEY
                </p>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Dashboard Overview
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Track your progress and keep moving forward.
                </p>
              </div>

              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
              >
                Explore Courses <ArrowUpRight size={17} />
              </Link>
            </div>

            {profileError && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                <AlertCircle size={17} />
                {profileError}
              </div>
            )}

            <div className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-100 sm:p-9">
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                  <Sparkles size={13} /> Keep growing
                </span>
                <h3 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
                  Small steps today.
                  <br />
                  Big achievements tomorrow.
                </h3>
                <p className="mt-3 max-w-lg text-sm leading-6 text-indigo-100">
                  Your learning journey is unique. Continue your courses,
                  practice your skills and celebrate every milestone.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('my-courses')}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  Continue Learning <Play size={15} fill="currentColor" />
                </button>
              </div>

              <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
              <GraduationCap
                size={190}
                className="pointer-events-none absolute -bottom-7 right-7 hidden rotate-[-12deg] text-white/10 lg:block"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: 'Enrolled Courses',
                  value: courses.length,
                  icon: BookOpen,
                  color: 'bg-indigo-50 text-indigo-600',
                  note: 'Your active learning',
                },
                {
                  label: 'Completed Lessons',
                  value: completedLessons,
                  icon: CheckCircle2,
                  color: 'bg-emerald-50 text-emerald-600',
                  note: 'Lessons completed',
                },
                {
                  label: 'Average Progress',
                  value: `${averageProgress}%`,
                  icon: BarChart3,
                  color: 'bg-amber-50 text-amber-600',
                  note: 'Across your courses',
                },
                {
                  label: 'Completed Courses',
                  value: completedCourses,
                  icon: Trophy,
                  color: 'bg-violet-50 text-violet-600',
                  note: 'Courses finished',
                },
              ].map((stat) => {
                const Icon = stat.icon

                return (
                  <div
                    key={stat.label}
                    className={`${cardClass} p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg`}
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                      <ArrowUpRight size={17} className="text-slate-300" />
                    </div>
                    <p className="mt-5 text-sm font-semibold text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{stat.note}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-3">
              <div className={`${cardClass} p-6 xl:col-span-2`}>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Your Learning Progress
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Progress across enrolled courses
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('my-courses')}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    View all
                  </button>
                </div>

                {coursesLoading ? (
                  <p className="py-8 text-center text-sm text-slate-400">
                    Loading courses...
                  </p>
                ) : courses.length === 0 ? (
                  <div className="py-8 text-center">
                    <BookOpen className="mx-auto mb-3 text-slate-300" size={32} />
                    <p className="font-bold text-slate-700">No enrolled courses yet</p>
                    <Link
                      to="/courses"
                      className="mt-3 inline-flex text-sm font-bold text-indigo-600"
                    >
                      Browse courses <ArrowRight size={15} className="ml-1" />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {courses.slice(0, 4).map((course) => {
                      const progress = getProgress(course.progress)

                      return (
                        <div key={course.id}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-800">
                                {course.title}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {course.category || 'Course'}
                              </p>
                            </div>
                            <span className="shrink-0 text-sm font-extrabold text-indigo-600">
                              {progress}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-600 transition-all duration-700"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                  <Target size={21} />
                </div>
                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                  Your Learning Goal
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Build a consistent learning habit. Complete lessons,
                  attempt quizzes and keep improving your skills.
                </p>
                <div className="mt-6 rounded-xl bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-500">Course progress</span>
                    <span className="text-indigo-600">{averageProgress}%</span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${averageProgress}%` }}
                    />
                  </div>
                </div>
                <p className="mt-4 text-[11px] leading-5 text-slate-500">
                  Keep going at your own pace. Your progress is saved as you learn.
                </p>
              </div>
            </div>
          </section>

          {/* My Courses */}
          <section id="my-courses" className="scroll-mt-28">
            {sectionHeading(
              'My Courses',
              'All the courses you are currently learning.'
            )}

            {coursesError && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {coursesError}
              </div>
            )}

            {coursesLoading ? (
              <div className={`${cardClass} p-10 text-center text-sm text-slate-400`}>
                Loading your courses...
              </div>
            ) : courses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="Your learning journey starts here"
                description="You haven't enrolled in any courses yet. Explore our courses and find something exciting to learn."
                action={
                  <Link
                    to="/courses"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Explore Courses <ArrowUpRight size={16} />
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
                {courses.map((course) => {
                  const progress = getProgress(course.progress)
                  const isComplete = progress >= 100

                  return (
                    <div
                      key={course.id}
                      className={`${cardClass} group overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
                    >
                      <div className="relative flex h-32 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-600">
                        <div className="absolute -right-6 -top-12 h-40 w-40 rounded-full border-[20px] border-white/10" />
                        <div className="absolute -bottom-14 left-8 h-32 w-32 rounded-full bg-white/10" />
                        <BookMarked size={48} className="relative text-white/90" />
                        <span className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                          {course.category || 'Learning'}
                        </span>
                        {isComplete && (
                          <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-bold text-emerald-950">
                            <Check size={12} /> Completed
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <h3 className="line-clamp-2 min-h-12 text-base font-extrabold text-slate-900">
                          {course.title}
                        </h3>

                        <p className="mt-2 text-xs text-slate-500">
                          Instructor: {course.instructor || 'EduSphere'}
                        </p>

                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-500">
                              Your progress
                            </span>
                            <span className="font-extrabold text-indigo-600">
                              {progress}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-600 transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2">
                          <Link
                            to={`/learn/${course.course_id}`}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-indigo-700"
                          >
                            {isComplete ? 'Review Course' : 'Continue Learning'}
                            <ArrowUpRight size={15} />
                          </Link>

                          <button
                            type="button"
                            title="Remove course"
                            disabled={deletingCourse === course.id}
                            onClick={() => removeCourse(course)}
                            className="rounded-xl border border-slate-200 p-3 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500 disabled:opacity-50"
                          >
                            {deletingCourse === course.id ? (
                              <RefreshCw size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Quiz Results */}
          <section id="quiz-results" className="scroll-mt-28">
            {sectionHeading(
              'Quiz Results',
              'Review your quiz attempts and track your knowledge.'
            )}

            {quizError && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {quizError}
              </div>
            )}

            {quizLoading ? (
              <div className={`${cardClass} p-10 text-center text-sm text-slate-400`}>
                Loading quiz results...
              </div>
            ) : quizAttempts.length === 0 ? (
              <EmptyState
                icon={Target}
                title="No quiz attempts yet"
                description="Your quiz results will appear here after you complete a lesson quiz."
                action={
                  <Link
                    to="/courses"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Find a Course <ArrowRight size={16} />
                  </Link>
                }
              />
            ) : (
              <div className={`${cardClass} overflow-hidden`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        <th className="px-6 py-4">Quiz / Lesson</th>
                        <th className="px-6 py-4">Score</th>
                        <th className="px-6 py-4">Result</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {quizAttempts.map((attempt) => {
                        const percentage = getScorePercentage(
                          attempt.score,
                          attempt.total_questions
                        )

                        return (
                          <tr key={attempt.id} className="transition hover:bg-slate-50">
                            <td className="px-6 py-5">
                              <p className="text-sm font-bold text-slate-800">
                                {lessonTitles[attempt.lesson_id] || 'Lesson Quiz'}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Quiz attempt
                              </p>
                            </td>
                            <td className="px-6 py-5 text-sm font-bold text-slate-700">
                              {attempt.score} / {attempt.total_questions}
                            </td>
                            <td className="px-6 py-5">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                                  percentage >= 70
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : percentage >= 40
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-rose-50 text-rose-600'
                                }`}
                              >
                                {Math.round(percentage)}%
                              </span>
                            </td>
                            <td className="px-6 py-5 text-xs text-slate-500">
                              {formatDate(attempt.attempted_at)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Certificates */}
          <section id="certificates" className="scroll-mt-28">
            {sectionHeading(
              'My Certificates',
              'Your achievements and course completion certificates.'
            )}

            {certificateError && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {certificateError}
              </div>
            )}

            {certificateLoading ? (
              <div className={`${cardClass} p-10 text-center text-sm text-slate-400`}>
                Loading certificates...
              </div>
            ) : certificates.length === 0 && completedCourses === 0 ? (
              <EmptyState
                icon={Award}
                title="Your certificates will appear here"
                description="Complete a course to unlock its certificate and celebrate your achievement."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {courses
                  .filter((course) => getProgress(course.progress) >= 100)
                  .map((course) => {
                    const certificate = getCourseCertificate(course)

                    return (
                      <div
                        key={course.id}
                        className={`${cardClass} overflow-hidden`}
                      >
                        <div className="flex items-center gap-4 bg-gradient-to-r from-indigo-700 to-violet-600 p-5 text-white">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
                            <Award size={25} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                              Course completed
                            </p>
                            <h3 className="mt-1 truncate font-extrabold">
                              {course.title}
                            </h3>
                          </div>
                        </div>

                        <div className="p-5">
                          {certificate ? (
                            <>
                              <div className="flex items-center gap-2 text-sm font-bold text-emerald-600">
                                <ShieldCheck size={18} />
                                Certificate issued
                              </div>
                              <p className="mt-2 text-xs text-slate-400">
                                Certificate No: {certificate.certificate_number || 'N/A'}
                              </p>
                              <button
                                type="button"
                                onClick={() => printCertificate(certificate)}
                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                              >
                                <FileText size={17} /> Print / Save Certificate
                              </button>
                            </>
                          ) : (
                            <>
                              <p className="text-sm text-slate-500">
                                Congratulations! Generate your course completion certificate.
                              </p>
                              <button
                                type="button"
                                disabled={generatingCertificate === course.course_id}
                                onClick={() => generateCertificate(course)}
                                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                              >
                                {generatingCertificate === course.course_id ? (
                                  <RefreshCw size={17} className="animate-spin" />
                                ) : (
                                  <Award size={17} />
                                )}
                                {generatingCertificate === course.course_id
                                  ? 'Generating...'
                                  : 'Generate Certificate'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}

                {certificates
                  .filter(
                    (certificate) =>
                      !courses.some(
                        (course) => course.course_id === certificate.course_id
                      )
                  )
                  .map((certificate) => (
                    <div
                      key={certificate.id}
                      className={`${cardClass} flex flex-col justify-between p-5`}
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <Award size={22} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900">
                              {certificate.course_title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Issued {formatDate(certificate.issued_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => printCertificate(certificate)}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                      >
                        <FileText size={17} /> Print / Save Certificate
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* Activity */}
          <section id="activity" className="scroll-mt-28">
            {sectionHeading(
              'Recent Activity',
              'A timeline of your learning activities.'
            )}

            {activityError && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">
                {activityError}
              </div>
            )}

            {activityLoading ? (
              <div className={`${cardClass} p-10 text-center text-sm text-slate-400`}>
                Loading activity...
              </div>
            ) : activityItems.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No recent activity"
                description="Your lesson completions and quiz attempts will show up here."
              />
            ) : (
              <div className={`${cardClass} p-6 sm:p-8`}>
                <div className="relative space-y-7 before:absolute before:bottom-4 before:left-[17px] before:top-4 before:w-px before:bg-slate-200">
                  {activityItems.map((item) => {
                    const isQuiz = item.type === 'quiz'
                    const percentage = getScorePercentage(
                      item.score,
                      item.total_questions
                    )

                    return (
                      <div key={item.id} className="relative flex gap-4">
                        <div
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isQuiz
                              ? 'bg-amber-50 text-amber-600'
                              : 'bg-emerald-50 text-emerald-600'
                          }`}
                        >
                          {isQuiz ? <Target size={17} /> : <CheckCircle2 size={17} />}
                        </div>

                        <div className="min-w-0 flex-1 pb-1">
                          <p className="text-sm font-bold text-slate-800">
                            {isQuiz ? 'Quiz attempted' : 'Lesson completed'}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {isQuiz
                              ? `${lessonTitles[item.lesson_id] || 'Lesson Quiz'} · ${Math.round(percentage)}% score`
                              : 'You completed a lesson successfully.'}
                          </p>
                          <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock size={12} />
                            {formatDateTime(item.date)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Profile */}
          <section id="profile" className="scroll-mt-28">
            {sectionHeading(
              'My Profile',
              'Your personal information and account details.'
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-600 p-7 text-white lg:col-span-1">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white/20 bg-white/15 text-3xl font-extrabold">
                  {(profileName || profileEmail || 'S').charAt(0).toUpperCase()}
                </div>
                <h3 className="mt-5 text-xl font-extrabold">
                  {profileName || 'Student'}
                </h3>
                <p className="mt-1 break-all text-sm text-indigo-100">
                  {profileEmail}
                </p>
                <div className="mt-6 border-t border-white/15 pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-100">
                    <ShieldCheck size={16} />
                    Student Account
                  </div>
                  <p className="mt-3 text-xs leading-5 text-indigo-100/80">
                    Your learning profile is managed securely through EduSphere.
                  </p>
                </div>
              </div>

              <div className={`${cardClass} p-6 lg:col-span-2`}>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Personal Information
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Update your profile information below.
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={profileName}
                        onChange={(event) => setProfileName(event.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        value={profileEmail}
                        disabled
                        className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3 pl-10 pr-4 text-sm text-slate-500 outline-none"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      Your registered email address cannot be changed here.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={profilePhone}
                        onChange={(event) => setProfilePhone(event.target.value)}
                        placeholder="Enter phone number"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                      />
                    </div>
                  </div>

                  {profileError && (
                    <p className="text-sm text-rose-500">{profileError}</p>
                  )}

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveSettings}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {saving ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Settings */}
          <section id="settings" className="scroll-mt-28">
            {sectionHeading(
              'Account Settings',
              'Manage your learning preferences.'
            )}

            <div className={`${cardClass} divide-y divide-slate-100`}>
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-800">
                      Email Notification Preference
                    </h3>
                    <p className="mt-1 max-w-md text-xs leading-5 text-slate-400">
                      Save your preference for email notifications. This setting
                      is stored locally and does not control server-side email delivery.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={emailNotifications}
                  onClick={() => setEmailNotifications((previous) => !previous)}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    emailNotifications ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      emailNotifications ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-800">
                      Account Security
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Your account is protected by Supabase authentication.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <CheckCircle2 size={15} /> Active
                </span>
              </div>
            </div>

            <div className={`${cardClass} mt-6 overflow-hidden`}>
              <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">Change Password</h3>
                    <p className="mt-1 text-xs text-slate-500">Update your account password securely.</p>
                  </div>
                </div>
              </div>

              <form onSubmit={changeStudentPassword} className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
                {[
                  { label: 'Current Password', value: currentPassword, setter: setCurrentPassword, autocomplete: 'current-password' },
                  { label: 'New Password', value: newPassword, setter: setNewPassword, autocomplete: 'new-password' },
                  { label: 'Confirm New Password', value: confirmPassword, setter: setConfirmPassword, autocomplete: 'new-password' },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="mb-2 block text-xs font-bold text-slate-600">{field.label}</label>
                    <div className="relative">
                      <input
                        type={showPasswords ? 'text' : 'password'}
                        value={field.value}
                        onChange={(event) => field.setter(event.target.value)}
                        autoComplete={field.autocomplete}
                        required
                        minLength={field.label === 'Current Password' ? undefined : 8}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                        placeholder={field.label === 'Current Password' ? 'Enter current password' : field.label === 'New Password' ? 'Enter new password' : 'Enter confirm new password'}
                      />
                      <button type="button" onClick={() => setShowPasswords((value) => !value)} aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>
                ))}

                <div className="flex flex-col justify-end gap-2 md:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-400">Use at least 8 characters for your new password.</p>
                  <button type="submit" disabled={passwordSaving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                    {passwordSaving ? <RefreshCw size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                    {passwordSaving ? 'Updating...' : 'Update Password'}
                  </button>
                </div>

                {passwordError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600 md:col-span-2">{passwordError}</p>}
                {passwordMessage && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 md:col-span-2">{passwordMessage}</p>}
              </form>
            </div>

            {settingsMessage && (
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <CheckCircle2 size={17} />
                {settingsMessage}
              </div>
            )}

            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-extrabold text-slate-900">
                  Save Your Preferences
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Save your profile details and local preferences.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={saveSettings}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>

          <footer className="border-t border-slate-200 pt-6 text-center">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} EduSphere. All rights reserved.
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Learn. Grow. Achieve.
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Dashboard