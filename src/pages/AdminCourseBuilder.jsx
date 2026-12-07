
import { useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { supabase } from '../lib/supabaseClient'
import {
  Menu,
  Plus,
  BookOpen,
  PlayCircle,
  Trash2,
  RefreshCw,
  Video,
  Layers3,
  Eye,
  EyeOff,
} from 'lucide-react'

function getYoutubeEmbedUrl(url) {
  if (!url) return ''

  try {
    const parsed = new URL(url)
    let videoId = ''

    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.slice(1)
    } else if (parsed.hostname.includes('youtube.com')) {
      videoId = parsed.searchParams.get('v') || ''

      if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]
      }
    }

    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : ''
  } catch {
    return ''
  }
}

export default function AdminCourseBuilder() {
  const [mobileMenu, setMobileMenu] = useState(false)
  const [courses, setCourses] = useState([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [sections, setSections] = useState([])
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [sectionTitle, setSectionTitle] = useState('')
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonDescription, setLessonDescription] = useState('')
  const [lessonSection, setLessonSection] = useState('')
  const [videoUrl, setVideoUrl] = useState('')

  async function loadCourses() {
    setLoading(true)
    setError('')

    const { data, error } = await supabase
      .from('courses')
      .select('id, title')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setCourses(data || [])

    if (data?.length) {
      setSelectedCourse((current) => current || data[0].id)
    }

    setLoading(false)
  }

  async function loadContent(courseId) {
    if (!courseId) {
      setSections([])
      setLessons([])
      return
    }

    const [sectionResult, lessonResult] = await Promise.all([
      supabase
        .from('course_sections')
        .select('*')
        .eq('course_id', courseId)
        .order('position', { ascending: true }),

      supabase
        .from('course_lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('position', { ascending: true }),
    ])

    if (sectionResult.error || lessonResult.error) {
      setError(sectionResult.error?.message || lessonResult.error?.message)
      return
    }

    setSections(sectionResult.data || [])
    setLessons(lessonResult.data || [])
  }

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    loadContent(selectedCourse)
  }, [selectedCourse])

  async function addSection(event) {
    event.preventDefault()
    if (!sectionTitle.trim() || !selectedCourse) return

    setSaving(true)
    setError('')
    setSuccess('')

    const { error } = await supabase.from('course_sections').insert({
      course_id: selectedCourse,
      title: sectionTitle.trim(),
      position: sections.length + 1,
    })

    if (error) {
      setError(error.message)
    } else {
      setSectionTitle('')
      setSuccess('Chapter successfully added.')
      await loadContent(selectedCourse)
    }

    setSaving(false)
  }

  async function addLesson(event) {
    event.preventDefault()

    if (!lessonTitle.trim() || !selectedCourse) return

    if (videoUrl.trim() && !getYoutubeEmbedUrl(videoUrl.trim())) {
      setError('Please enter a valid YouTube video URL.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    const { error } = await supabase.from('course_lessons').insert({
      course_id: selectedCourse,
      section_id: lessonSection || null,
      title: lessonTitle.trim(),
      description: lessonDescription.trim(),
      video_url: videoUrl.trim(),
      position: lessons.length + 1,
      is_published: false,
    })

    if (error) {
      setError(error.message)
    } else {
      setLessonTitle('')
      setLessonDescription('')
      setLessonSection('')
      setVideoUrl('')
      setSuccess('Lesson successfully added.')
      await loadContent(selectedCourse)
    }

    setSaving(false)
  }

  async function togglePublish(lesson) {
    setError('')
    setSuccess('')

    const { error } = await supabase
      .from('course_lessons')
      .update({ is_published: !lesson.is_published })
      .eq('id', lesson.id)

    if (error) {
      setError(error.message)
    } else {
      setSuccess(lesson.is_published ? 'Lesson unpublished.' : 'Lesson published.')
      await loadContent(selectedCourse)
    }
  }

  async function deleteSection(section) {
    const confirmed = window.confirm(
      `Delete "${section.title}"? Lessons inside this chapter will also be deleted.`,
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('course_sections')
      .delete()
      .eq('id', section.id)

    if (error) {
      setError(error.message)
    } else {
      setSuccess('Chapter deleted.')
      await loadContent(selectedCourse)
    }
  }

  async function deleteLesson(lesson) {
    const confirmed = window.confirm(`Delete "${lesson.title}"?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('course_lessons')
      .delete()
      .eq('id', lesson.id)

    if (error) {
      setError(error.message)
    } else {
      setSuccess('Lesson deleted.')
      await loadContent(selectedCourse)
    }
  }

  const selectedCourseName =
    courses.find((course) => course.id === selectedCourse)?.title || ''

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        active="builder"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen lg:ml-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Course Builder</h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage chapters, lessons and video content
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              loadCourses()
              loadContent(selectedCourse)
            }}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto max-w-6xl space-y-6 p-5 sm:p-8">
          <div>
            <p className="text-sm font-semibold text-indigo-600">CONTENT MANAGEMENT</p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Build your course
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add chapters, lessons and YouTube videos to your courses.
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <label className="mb-2 block text-sm font-bold text-slate-700">
              Select course
            </label>

            {loading ? (
              <p className="text-sm text-slate-500">Loading courses...</p>
            ) : courses.length === 0 ? (
              <p className="text-sm text-slate-500">
                No courses found. Create a course from Admin Courses first.
              </p>
            ) : (
              <select
                value={selectedCourse}
                onChange={(event) => {
                  setSelectedCourse(event.target.value)
                  setError('')
                  setSuccess('')
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            )}

            {selectedCourseName && (
              <p className="mt-2 text-xs text-slate-500">
                Editing: <span className="font-semibold text-indigo-700">{selectedCourseName}</span>
              </p>
            )}
          </section>

          {selectedCourse && (
            <>
              <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Layers3 size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Add chapter</h3>
                      <p className="text-xs text-slate-500">Create a new course section</p>
                    </div>
                  </div>

                  <form onSubmit={addSection} className="space-y-4">
                    <input
                      value={sectionTitle}
                      onChange={(event) => setSectionTitle(event.target.value)}
                      placeholder="Example: Introduction to Web Development"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <button
                      disabled={saving}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Plus size={18} />
                      Add Chapter
                    </button>
                  </form>
                </section>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Video size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">Add lesson</h3>
                      <p className="text-xs text-slate-500">Add a lesson and YouTube video</p>
                    </div>
                  </div>

                  <form onSubmit={addLesson} className="space-y-3">
                    <input
                      value={lessonTitle}
                      onChange={(event) => setLessonTitle(event.target.value)}
                      placeholder="Lesson title"
                      required
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <select
                      value={lessonSection}
                      onChange={(event) => setLessonSection(event.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                      <option value="">No chapter (optional)</option>
                      {sections.map((section) => (
                        <option key={section.id} value={section.id}>
                          {section.title}
                        </option>
                      ))}
                    </select>

                    <textarea
                      value={lessonDescription}
                      onChange={(event) => setLessonDescription(event.target.value)}
                      placeholder="Lesson description"
                      rows={2}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <input
                      value={videoUrl}
                      onChange={(event) => setVideoUrl(event.target.value)}
                      placeholder="Paste YouTube video URL"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                      disabled={saving}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Plus size={18} />
                      Add Lesson
                    </button>
                  </form>
                </section>
              </div>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Course content</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {sections.length} chapters · {lessons.length} lessons
                    </p>
                  </div>
                  <BookOpen className="text-indigo-600" size={23} />
                </div>

                {sections.length === 0 && lessons.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                    <BookOpen className="mx-auto mb-3 text-slate-300" size={34} />
                    <p className="font-semibold text-slate-700">No content added yet</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Start by adding your first chapter or lesson.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {sections.map((section) => (
                      <div key={section.id} className="rounded-xl border border-slate-200 p-4">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Layers3 size={18} className="text-indigo-600" />
                            <h4 className="font-bold text-slate-800">{section.title}</h4>
                          </div>
                          <button
                            onClick={() => deleteSection(section)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete chapter"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="space-y-2">
                          {lessons
                            .filter((lesson) => lesson.section_id === section.id)
                            .map((lesson) => (
                              <LessonRow
                                key={lesson.id}
                                lesson={lesson}
                                onToggle={togglePublish}
                                onDelete={deleteLesson}
                              />
                            ))}

                          {lessons.filter((lesson) => lesson.section_id === section.id).length === 0 && (
                            <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                              No lessons in this chapter yet.
                            </p>
                          )}
                        </div>
                      </div>
                    ))}

                    {lessons.filter((lesson) => !lesson.section_id).length > 0 && (
                      <div className="rounded-xl border border-slate-200 p-4">
                        <h4 className="mb-3 font-bold text-slate-800">Other lessons</h4>
                        <div className="space-y-2">
                          {lessons
                            .filter((lesson) => !lesson.section_id)
                            .map((lesson) => (
                              <LessonRow
                                key={lesson.id}
                                lesson={lesson}
                                onToggle={togglePublish}
                                onDelete={deleteLesson}
                              />
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function LessonRow({ lesson, onToggle, onDelete }) {
  const embedUrl = getYoutubeEmbedUrl(lesson.video_url)

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-1 text-indigo-600">
          <PlayCircle size={19} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">{lesson.title}</p>
          <p className="mt-1 text-xs text-slate-500">
            {embedUrl ? 'YouTube video added' : 'No video link'}
            {' · '}
            {lesson.is_published ? 'Published' : 'Draft'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {embedUrl && (
          <a
            href={lesson.video_url}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:text-indigo-600"
          >
            Preview
          </a>
        )}

        <button
          onClick={() => onToggle(lesson)}
          className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
        >
          {lesson.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
          {lesson.is_published ? 'Unpublish' : 'Publish'}
        </button>

        <button
          onClick={() => onDelete(lesson)}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
          title="Delete lesson"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}
