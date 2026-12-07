
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  PlayCircle,
  LockKeyhole,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'

const courseLessons = {
  'web-development': {
    title: 'Complete Web Development Bootcamp',
    lessons: [
      { id: 'web-1', title: 'Introduction to Web Development', duration: '12 min', videoUrl: '' },
      { id: 'web-2', title: 'HTML Fundamentals', duration: '25 min', videoUrl: '' },
      { id: 'web-3', title: 'CSS Fundamentals', duration: '30 min', videoUrl: '' },
      { id: 'web-4', title: 'JavaScript Basics', duration: '35 min', videoUrl: '' },
      { id: 'web-5', title: 'Building Your First Website', duration: '40 min', videoUrl: '' },
    ],
  },
  'ui-ux-design': {
    title: 'UI/UX Design Masterclass',
    lessons: [
      { id: 'ui-1', title: 'Introduction to UI/UX', duration: '15 min', videoUrl: '' },
      { id: 'ui-2', title: 'Design Principles', duration: '25 min', videoUrl: '' },
      { id: 'ui-3', title: 'Wireframing Basics', duration: '30 min', videoUrl: '' },
      { id: 'ui-4', title: 'Prototyping', duration: '35 min', videoUrl: '' },
    ],
  },
  business: {
    title: 'Business & Entrepreneurship',
    lessons: [
      { id: 'biz-1', title: 'Introduction to Business', duration: '15 min', videoUrl: '' },
      { id: 'biz-2', title: 'Business Planning', duration: '25 min', videoUrl: '' },
      { id: 'biz-3', title: 'Marketing Fundamentals', duration: '30 min', videoUrl: '' },
      { id: 'biz-4', title: 'Growing a Business', duration: '35 min', videoUrl: '' },
    ],
  },
  english: {
    title: 'English Speaking Course',
    lessons: [
      { id: 'eng-1', title: 'Introduction to Spoken English', duration: '12 min', videoUrl: '' },
      { id: 'eng-2', title: 'Daily Use Vocabulary', duration: '20 min', videoUrl: '' },
      { id: 'eng-3', title: 'Basic Grammar', duration: '25 min', videoUrl: '' },
      { id: 'eng-4', title: 'Speaking Practice', duration: '30 min', videoUrl: '' },
    ],
  },
  react: {
    title: 'React JS Complete Course',
    lessons: [
      { id: 'react-1', title: 'Introduction to React', duration: '15 min', videoUrl: '' },
      { id: 'react-2', title: 'Components and JSX', duration: '25 min', videoUrl: '' },
      { id: 'react-3', title: 'Props and State', duration: '30 min', videoUrl: '' },
      { id: 'react-4', title: 'React Hooks', duration: '35 min', videoUrl: '' },
    ],
  },
  'graphic-design': {
    title: 'Graphic Design Fundamentals',
    lessons: [
      { id: 'graphic-1', title: 'Introduction to Graphic Design', duration: '15 min', videoUrl: '' },
      { id: 'graphic-2', title: 'Color Theory', duration: '25 min', videoUrl: '' },
      { id: 'graphic-3', title: 'Typography', duration: '30 min', videoUrl: '' },
      { id: 'graphic-4', title: 'Design Composition', duration: '35 min', videoUrl: '' },
    ],
  },
}

function getYouTubeEmbedUrl(url) {
  if (!url) return ''

  try {
    const parsed = new URL(url)

    if (parsed.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`
    }

    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v')

      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`
      }

      if (parsed.pathname.startsWith('/embed/')) {
        return url
      }
    }
  } catch {
    return ''
  }

  return ''
}

function Learning() {
  const { courseId } = useParams()
  const navigate = useNavigate()

  const course = courseLessons[courseId]

  const [enrollment, setEnrollment] = useState(null)
  const [completedLessons, setCompletedLessons] = useState([])
  const [activeLesson, setActiveLesson] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const lessons = course?.lessons || []
  const currentLesson = lessons[activeLesson]
  const completedCount = completedLessons.length
  const progress = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0

  useEffect(() => {
    let mounted = true

    async function loadCourse() {
      setLoading(true)
      setError('')

      const { data: authData, error: authError } =
        await supabase.auth.getUser()

      if (authError || !authData.user) {
        navigate('/login', { replace: true })
        return
      }

      if (!course) {
        setError('Course lessons could not be found.')
        setLoading(false)
        return
      }

      const user = authData.user

      const { data: enrollmentData, error: enrollmentError } =
        await supabase
          .from('enrollments')
          .select('id, title, course_id')
          .eq('user_id', user.id)
          .eq('course_id', courseId)
          .maybeSingle()

      if (!mounted) return

      if (enrollmentError) {
        setError(enrollmentError.message)
        setLoading(false)
        return
      }

      if (!enrollmentData) {
        navigate('/dashboard', { replace: true })
        return
      }

      setEnrollment(enrollmentData)

      const { data: progressData, error: progressError } =
        await supabase
          .from('lesson_progress')
          .select('lesson_id, completed')
          .eq('user_id', user.id)
          .eq('course_id', courseId)
          .eq('completed', true)

      if (!mounted) return

      if (progressError) {
        setError(progressError.message)
      } else {
        setCompletedLessons(
          (progressData || []).map((item) => item.lesson_id)
        )
      }

      setLoading(false)
    }

    loadCourse()

    return () => {
      mounted = false
    }
  }, [courseId, course, navigate])

  async function toggleLesson(lesson) {
    if (!enrollment || saving) return

    setSaving(true)
    setError('')

    const isCompleted = completedLessons.includes(lesson.id)
    const nextCompleted = isCompleted
      ? completedLessons.filter((id) => id !== lesson.id)
      : [...completedLessons, lesson.id]

    const nextProgress = Math.round(
      (nextCompleted.length / lessons.length) * 100
    )

    const { data: authData } = await supabase.auth.getUser()

    if (!authData.user) {
      navigate('/login', { replace: true })
      return
    }

    const { error: saveError } = await supabase
      .from('lesson_progress')
      .upsert(
        {
          user_id: authData.user.id,
          course_id: courseId,
          lesson_id: lesson.id,
          completed: !isCompleted,
          completed_at: isCompleted ? null : new Date().toISOString(),
        },
        {
          onConflict: 'user_id,course_id,lesson_id',
        }
      )

    if (saveError) {
      setError(saveError.message)
      setSaving(false)
      return
    }

    const { error: enrollmentError } = await supabase
      .from('enrollments')
      .update({ progress: nextProgress })
      .eq('id', enrollment.id)
      .eq('user_id', authData.user.id)

    if (enrollmentError) {
      setError(enrollmentError.message)
    } else {
      setCompletedLessons(nextCompleted)
    }

    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
      </div>
    )
  }

  if (error && !enrollment) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          Unable to open course
        </h2>
        <p className="mt-3 text-sm text-red-600">{error}</p>
        <Link
          to="/dashboard"
          className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    )
  }

  if (!course || !currentLesson) return null

  const embedUrl = getYouTubeEmbedUrl(currentLesson.videoUrl)

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <div className="flex items-center gap-2 text-indigo-700">
            <BookOpen size={21} />
            <span className="font-extrabold">EduSphere</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-7">
          <p className="text-sm font-semibold text-indigo-600">
            MY LEARNING
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {enrollment?.title || course.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <PlayCircle size={17} />
              {lessons.length} Lessons
            </span>

            <span className="flex items-center gap-1.5">
              <CheckCircle2 size={17} />
              {completedCount} Completed
            </span>
          </div>
        </div>

        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-700">
              Your Course Progress
            </span>
            <span className="text-sm font-extrabold text-indigo-600">
              {progress}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="aspect-video bg-slate-950">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={currentLesson.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : currentLesson.videoUrl ? (
                  <video
                    key={currentLesson.videoUrl}
                    src={currentLesson.videoUrl}
                    controls
                    className="h-full w-full"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center px-5 text-center text-white">
                    <PlayCircle size={55} className="mb-4 text-indigo-300" />
                    <h2 className="text-lg font-bold">
                      Video lesson coming soon
                    </h2>
                    <p className="mt-2 max-w-sm text-sm text-slate-300">
                      Add this lesson's video URL to the course lesson data to
                      display it here.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Lesson {activeLesson + 1} of {lessons.length}
                </p>

                <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                  {currentLesson.title}
                </h2>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={16} />
                  {currentLesson.duration}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => toggleLesson(currentLesson)}
                    disabled={saving}
                    className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition disabled:opacity-60 ${
                      completedLessons.includes(currentLesson.id)
                        ? 'border border-green-200 bg-green-50 text-green-700'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    <CheckCircle2 size={18} />
                    {saving
                      ? 'Saving...'
                      : completedLessons.includes(currentLesson.id)
                        ? 'Mark as Incomplete'
                        : 'Mark as Complete'}
                  </button>

                  <button
                    onClick={() =>
                      setActiveLesson((index) =>
                        Math.min(index + 1, lessons.length - 1)
                      )
                    }
                    disabled={activeLesson === lessons.length - 1}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Next Lesson
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-extrabold text-slate-900">
                Course Content
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Select a lesson to start learning.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {lessons.map((lesson, index) => {
                const isComplete = completedLessons.includes(lesson.id)
                const isActive = activeLesson === index

                return (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLesson(index)}
                    className={`flex w-full items-start gap-3 p-4 text-left transition ${
                      isActive ? 'bg-indigo-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="mt-0.5 text-indigo-600">
                      {isComplete ? (
                        <CheckCircle2 size={20} />
                      ) : isActive ? (
                        <PlayCircle size={20} />
                      ) : (
                        <Circle size={20} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-800">
                        {index + 1}. {lesson.title}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {lesson.duration}
                      </span>
                    </span>

                    {isActive && (
                      <span className="text-indigo-600">
                        <LockKeyhole size={15} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Learning
