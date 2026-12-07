
  import { useEffect, useMemo, useState } from 'react'
  import { useNavigate, useParams } from 'react-router-dom'
  import {
    GraduationCap,
    BookOpen,
    CheckCircle2,
    Circle,
    Clock3,
    Play,
    ChevronDown,
    ChevronRight,
    Menu,
    X,
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    FileText,
    ListChecks,
    ShieldCheck,
    AlertCircle,
    RotateCcw,
    LoaderCircle,
  } from 'lucide-react'
  import { supabase } from '../lib/supabaseClient'


  async function createLearningNotification({
    userId,
    title,
    message,
    type = 'learning',
  }) {
    const { error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        message,
        type,
        is_read: false,
      })

    if (error) {
      console.error('Notification creation failed:', error)
    }
  }


  /* =========================================
    COURSE CONTENT
  ========================================= */

  const courseData = {
    'web-development': {
      title: 'Complete Web Development Bootcamp',
      category: 'Development',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'web-chapter-1',
          title: 'Getting Started',
          lessons: [
            {
              id: 'web-lesson-1',
              title: 'Welcome to the Course',
              duration: '5 min',
              description:
                'Is lesson mein aap course ka introduction, learning roadmap aur web development ke basic concepts samjhenge.',
              resources: [],
              quiz: [
                {
                  question: 'HTML ka full form kya hai?',
                  options: [
                    'Hyper Text Markup Language',
                    'High Text Machine Language',
                    'Hyper Tool Multi Language',
                    'Home Text Markup Language',
                  ],
                  answer: 0,
                },
                {
                  question: 'HTML file ka extension kya hota hai?',
                  options: ['.css', '.html', '.js', '.jsx'],
                  answer: 1,
                },
              ],
            },
            {
              id: 'web-lesson-2',
              title: 'How the Web Works',
              duration: '18 min',
              description:
                'Web browser, server, HTTP aur websites ke working process ko samjhein.',
            },
          ],
        },
        {
          id: 'web-chapter-2',
          title: 'HTML Fundamentals',
          lessons: [
            {
              id: 'web-lesson-3',
              title: 'Introduction to HTML',
              duration: '22 min',
              description:
                'HTML structure, elements, tags aur attributes ki fundamentals seekhein.',
            },
            {
              id: 'web-lesson-4',
              title: 'HTML Document Structure',
              duration: '25 min',
              description:
                'HTML document ka complete structure aur semantic elements samjhein.',
            },
          ],
        },
        {
          id: 'web-chapter-3',
          title: 'CSS Fundamentals',
          lessons: [
            {
              id: 'web-lesson-5',
              title: 'Introduction to CSS',
              duration: '20 min',
              description:
                'CSS selectors, properties aur styling ka introduction.',
            },
            {
              id: 'web-lesson-6',
              title: 'Colors and Typography',
              duration: '24 min',
              description:
                'Colors, fonts, text styling aur typography ke concepts seekhein.',
            },
          ],
        },
        {
          id: 'web-chapter-4',
          title: 'JavaScript Basics',
          lessons: [
            {
              id: 'web-lesson-7',
              title: 'Introduction to JavaScript',
              duration: '30 min',
              description:
                'JavaScript programming aur browser interaction ka introduction.',
            },
            {
              id: 'web-lesson-8',
              title: 'Variables and Data Types',
              duration: '28 min',
              description:
                'Variables, strings, numbers, booleans aur basic data types seekhein.',
            },
          ],
        },
      ],
    },

    'ui-ux-design': {
      title: 'UI/UX Design Masterclass',
      category: 'Design',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'ui-chapter-1',
          title: 'Design Fundamentals',
          lessons: [
            {
              id: 'ui-lesson-1',
              title: 'Introduction to UI/UX',
              duration: '12 min',
              description:
                'UI aur UX design ke concepts aur unke differences samjhein.',
            },
            {
              id: 'ui-lesson-2',
              title: 'Design Principles',
              duration: '25 min',
              description:
                'Balance, contrast, hierarchy aur consistency ke principles seekhein.',
            },
          ],
        },
        {
          id: 'ui-chapter-2',
          title: 'User Experience',
          lessons: [
            {
              id: 'ui-lesson-3',
              title: 'User Research',
              duration: '30 min',
              description:
                'User research aur audience understanding ke methods seekhein.',
            },
            {
              id: 'ui-lesson-4',
              title: 'Wireframing Basics',
              duration: '28 min',
              description:
                'Wireframes aur user flows create karne ka process samjhein.',
            },
          ],
        },
      ],
    },

    business: {
      title: 'Business and Entrepreneurship',
      category: 'Business',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'business-chapter-1',
          title: 'Business Foundations',
          lessons: [
            {
              id: 'business-lesson-1',
              title: 'Introduction to Business',
              duration: '15 min',
              description:
                'Business fundamentals aur entrepreneurship ka introduction.',
            },
            {
              id: 'business-lesson-2',
              title: 'Business Models',
              duration: '25 min',
              description:
                'Different business models aur value propositions samjhein.',
            },
          ],
        },
        {
          id: 'business-chapter-2',
          title: 'Business Growth',
          lessons: [
            {
              id: 'business-lesson-3',
              title: 'Marketing Fundamentals',
              duration: '30 min',
              description:
                'Marketing strategy aur customer acquisition ke basics seekhein.',
            },
            {
              id: 'business-lesson-4',
              title: 'Business Planning',
              duration: '35 min',
              description:
                'Business planning aur goal setting ka process samjhein.',
            },
          ],
        },
      ],
    },

    
    english: {
      title: 'English Communication Skills',
      category: 'Language',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'english-chapter-1',
          title: 'English Fundamentals',
          lessons: [
            {
              id: 'english-lesson-1',
              title: 'Introduction to English',
              duration: '12 min',
              description:
                'English communication aur language learning ka introduction.',
              quiz: [
                {
                  question: 'Which of the following is a vowel?',
                  options: ['B', 'C', 'A', 'D'],
                  answer: 2,
                },
                {
                  question: 'What is the plural of "Child"?',
                  options: ['Childs', 'Children', 'Childes', 'Childrens'],
                  answer: 1,
                },
                {
                  question: 'Choose the correct sentence.',
                  options: [
                    'She go to school.',
                    'She going to school.',
                    'She goes to school.',
                    'She gone to school.',
                  ],
                  answer: 2,
                },
                {
                  question: 'What is the opposite of "Happy"?',
                  options: ['Joyful', 'Sad', 'Excited', 'Cheerful'],
                  answer: 1,
                },
                {
                  question: 'Which word is a noun?',
                  options: ['Beautiful', 'Quickly', 'Teacher', 'Running'],
                  answer: 2,
                },
              ],
            },
            {
              id: 'english-lesson-2',
              title: 'Basic Grammar',
              duration: '20 min',
              description:
                'Grammar ke basic rules aur sentence structure seekhein.',
            },
          ],
        },
        {
          id: 'english-chapter-2',
          title: 'Communication Skills',
          lessons: [
            {
              id: 'english-lesson-3',
              title: 'Speaking Practice',
              duration: '25 min',
              description:
                'Daily conversation aur speaking confidence develop karein.',
            },
            {
              id: 'english-lesson-4',
              title: 'Vocabulary Building',
              duration: '18 min',
              description:
                'New words aur vocabulary improvement ke techniques seekhein.',
            },
          ],
        },
      ],
    },

    react: {
      title: 'React JS Complete Course',
      category: 'Development',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'react-chapter-1',
          title: 'React Fundamentals',
          lessons: [
            {
              id: 'react-lesson-1',
              title: 'Introduction to React',
              duration: '15 min',
              description:
                'React library aur component-based development samjhein.',
            },
            {
              id: 'react-lesson-2',
              title: 'Setting Up React',
              duration: '22 min',
              description:
                'React project setup aur development environment configure karein.',
            },
          ],
        },
        {
          id: 'react-chapter-2',
          title: 'React Development',
          lessons: [
            {
              id: 'react-lesson-3',
              title: 'Components and Props',
              duration: '30 min',
              description:
                'Reusable components aur props ke concepts seekhein.',
            },
            {
              id: 'react-lesson-4',
              title: 'State and Events',
              duration: '35 min',
              description:
                'React state management aur event handling samjhein.',
            },
          ],
        },
      ],
    },

    'graphic-design': {
      title: 'Graphic Design Professional Course',
      category: 'Design',
      instructor: 'EduSphere Academy',
      chapters: [
        {
          id: 'graphic-chapter-1',
          title: 'Design Essentials',
          lessons: [
            {
              id: 'graphic-lesson-1',
              title: 'Introduction to Graphic Design',
              duration: '15 min',
              description:
                'Graphic design fundamentals aur visual communication seekhein.',
            },
            {
              id: 'graphic-lesson-2',
              title: 'Color Theory',
              duration: '25 min',
              description:
                'Color combinations, color harmony aur color psychology samjhein.',
            },
          ],
        },
        {
          id: 'graphic-chapter-2',
          title: 'Professional Design',
          lessons: [
            {
              id: 'graphic-lesson-3',
              title: 'Typography',
              duration: '22 min',
              description:
                'Typography, font pairing aur text hierarchy seekhein.',
            },
            {
              id: 'graphic-lesson-4',
              title: 'Layout and Composition',
              duration: '30 min',
              description:
                'Professional layouts aur visual composition create karna seekhein.',
            },
          ],
        },
      ],
    },
  }

  /* =========================================
    QUIZ COMPONENT
  ========================================= */


  
function LessonQuiz({ userId, courseId, lessonId }) {
  const [quiz, setQuiz] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const loadQuiz = async () => {
      setLoading(true)
      setError('')
      setQuiz(null)
      setQuestions([])
      setAnswers({})
      setResult(null)

      try {
        const { data: quizData, error: quizError } = await supabase
          .from('lesson_quizzes')
          .select('id, title')
          .eq('lesson_id', lessonId)
          .eq('is_published', true)
          .maybeSingle()

        if (quizError) throw quizError

        if (!quizData) {
          if (mounted) setLoading(false)
          return
        }

        const { data: questionData, error: questionError } = await supabase
          .from('lesson_quiz_questions')
          .select('id, question, options, position')
          .eq('quiz_id', quizData.id)
          .order('position', { ascending: true })

        if (questionError) throw questionError

        if (!mounted) return

        setQuiz(quizData)
        setQuestions(questionData || [])
      } catch (err) {
        if (mounted) {
          setError(err.message || 'Unable to load quiz.')
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }

    if (lessonId) loadQuiz()

    return () => {
      mounted = false
    }
  }, [lessonId])

  const submitQuiz = async () => {
    if (questions.length === 0 || saving) return

    if (Object.keys(answers).length !== questions.length) {
      setError('Please answer all questions before submitting.')
      return
    }

    setSaving(true)
    setError('')

    try {
      const { data, error: submitError } = await supabase.rpc(
        'submit_lesson_quiz',
        {
          p_quiz_id: quiz.id,
          p_answers: answers,
        }
      )

      if (submitError) throw submitError

      const attempt = Array.isArray(data) ? data[0] : data

      if (!attempt) {
        throw new Error('Unable to retrieve your quiz result.')
      }

      setResult({
        score: Number(attempt.score),
        total: Number(attempt.total_questions),
      })

      await createLearningNotification({
        userId,
        title: 'Quiz Completed',
        message: `You completed "${quiz.title}" and scored ${attempt.score}/${attempt.total_questions}.`,
        type: 'quiz',
      })
    } catch (err) {
      setError(err.message || 'Unable to submit quiz.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <LoaderCircle className="mx-auto animate-spin text-indigo-600" size={28} />
        <p className="mt-3 text-sm text-slate-500">Loading lesson quiz...</p>
      </div>
    )
  }

  if (!quiz) return null

  const percentage = result
    ? Math.round((result.score / result.total) * 100)
    : 0

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
            <ListChecks size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="font-bold text-slate-900">{quiz.title}</h2>
            <p className="mt-1 text-xs text-slate-500">
              Test your understanding of this lesson
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-7 p-5 sm:p-6">
        {questions.map((question, index) => (
          <div key={question.id} className="min-w-0">
            <p className="break-words font-semibold leading-6 text-slate-800">
              {index + 1}. {question.question}
            </p>

            <div className="mt-3 grid gap-2">
              {(Array.isArray(question.options) ? question.options : []).map(
                (option, optionIndex) => {
                  const selected = answers[question.id] === optionIndex

                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={!!result || saving}
                      onClick={() => {
                        setAnswers((previous) => ({
                          ...previous,
                          [question.id]: optionIndex,
                        }))
                        setError('')
                      }}
                      className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${
                        selected
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                      } disabled:cursor-default`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {String.fromCharCode(65 + optionIndex)}
                      </span>

                      <span className="min-w-0 flex-1 break-words">
                        {option}
                      </span>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-indigo-600"
                        />
                      )}
                    </button>
                  )
                }
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!result ? (
          <button
            type="button"
            onClick={submitQuiz}
            disabled={
              saving ||
              questions.length === 0 ||
              Object.keys(answers).length !== questions.length
            }
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
          >
            {saving ? 'Submitting...' : 'Submit Quiz'}
          </button>
        ) : (
          <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
            <p className="text-sm font-semibold text-indigo-900">
              Quiz completed successfully
            </p>

            <p className="mt-3 text-3xl font-extrabold text-indigo-700">
              {result.score}/{result.total}
            </p>

            <p className="mt-1 text-sm text-indigo-800">
              Your score: {percentage}%
            </p>

            <p className="mt-3 text-xs font-semibold text-green-700">
              Your result has been saved.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

  /* =========================================
    MAIN LEARNING PAGE
  ========================================= */

  function getYoutubeEmbedUrl(url) {
    if (!url) return ''

    try {
      const parsed = new URL(url)
      let videoId = ''

      if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1).split('/')[0]
      } else if (parsed.hostname.includes('youtube.com')) {
        if (parsed.pathname === '/watch') {
          videoId = parsed.searchParams.get('v') || ''
        } else if (
          parsed.pathname.startsWith('/embed/') ||
          parsed.pathname.startsWith('/shorts/')
        ) {
          videoId = parsed.pathname.split('/')[2] || ''
        }
      }

      return videoId
        ? `https://www.youtube-nocookie.com/embed/${videoId}`
        : ''
    } catch {
      return ''
    }
  }

  function LearnCourse() {
    const { courseId } = useParams()
    const navigate = useNavigate()

    const [course, setCourse] = useState(null)
    const [chapters, setChapters] = useState([])
    const [userId, setUserId] = useState(null)
    const [selectedIndex, setSelectedIndex] = useState(0)
    const [completedLessonIds, setCompletedLessonIds] = useState([])
    const [expandedChapters, setExpandedChapters] = useState({})
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [pageError, setPageError] = useState('')
    const [saveMessage, setSaveMessage] = useState('')

    const allLessons = useMemo(
      () =>
        chapters.flatMap((chapter) =>
          chapter.lessons.map((lesson) => ({
            ...lesson,
            chapterId: chapter.id,
            chapterTitle: chapter.title,
          })),
        ),
      [chapters],
    )

    const selectedLesson = allLessons[selectedIndex]
    const completedCount = completedLessonIds.length
    const progress = allLessons.length
      ? Math.min(100, Math.round((completedCount / allLessons.length) * 100))
      : 0
    const courseCompleted =
    allLessons.length > 0 && completedCount === allLessons.length

    useEffect(() => {
      let mounted = true

      async function loadCourse() {
        setLoading(true)
        setPageError('')

        try {
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser()

          if (userError || !user) {
            navigate('/login', { replace: true })
            return
          }

          if (!mounted) return
          setUserId(user.id)

          const { data: courseRecord, error: courseError } = await supabase
            .from('courses')
            .select('id, title, category, instructor, is_free, price, is_published')
            .eq('id', courseId)
            .maybeSingle()

          if (courseError) throw courseError

          if (!courseRecord || !courseRecord.is_published) {
            navigate('/dashboard', { replace: true })
            return
          }

          const isFreeCourse =
            courseRecord.is_free || Number(courseRecord.price) === 0

          // Paid-course access remains blocked until payment verification is integrated.
          if (!isFreeCourse) {
            navigate(`/courses/${courseId}`, { replace: true })
            return
          }

          const { data: enrollment, error: enrollmentError } = await supabase
            .from('enrollments')
            .select('id, course_id')
            .eq('user_id', user.id)
            .eq('course_id', courseId)
            .maybeSingle()

          if (enrollmentError) throw enrollmentError

          if (!enrollment) {
            navigate('/dashboard', { replace: true })
            return
          }

          const [
            { data: sectionRows, error: sectionError },
            { data: lessonRows, error: lessonError },
            { data: progressRows, error: progressError },
          ] = await Promise.all([
            supabase
              .from('course_sections')
              .select('id, title, position')
              .eq('course_id', courseId)
              .order('position', { ascending: true }),
            supabase
              .from('course_lessons')
              .select('id, section_id, title, description, video_url, position')
              .eq('course_id', courseId)
              .eq('is_published', true)
              .order('position', { ascending: true }),
            supabase
              .from('lesson_progress')
              .select('lesson_id, completed')
              .eq('user_id', user.id)
              .eq('course_id', courseId)
              .eq('completed', true),
          ])

          if (sectionError) throw sectionError
          if (lessonError) throw lessonError
          if (progressError) throw progressError

          const safeSections = sectionRows || []
          const safeLessons = lessonRows || []

          const groupedChapters = safeSections.map((section) => ({
            id: section.id,
            title: section.title,
            lessons: safeLessons
              .filter((lesson) => lesson.section_id === section.id)
              .map((lesson) => ({
                id: lesson.id,
                title: lesson.title,
                duration: 'Video lesson',
                description: lesson.description || '',
                videoUrl: lesson.video_url || '',
                resources: [],
              })),
          }))

          const unassignedLessons = safeLessons
            .filter((lesson) => !lesson.section_id)
            .map((lesson) => ({
              id: lesson.id,
              title: lesson.title,
              duration: 'Video lesson',
              description: lesson.description || '',
              videoUrl: lesson.video_url || '',
              resources: [],
            }))

          if (unassignedLessons.length) {
            groupedChapters.push({
              id: 'unassigned-lessons',
              title: 'Other Lessons',
              lessons: unassignedLessons,
            })
          }

          if (!mounted) return

          setCourse({
            id: courseRecord.id,
            title: courseRecord.title,
            category: courseRecord.category || 'Course',
            instructor: courseRecord.instructor || 'EduSphere Academy',
          })
          setChapters(groupedChapters)

          const validLessonIds = new Set(
            groupedChapters.flatMap((chapter) =>
              chapter.lessons.map((lesson) => lesson.id),
            ),
          )

          const savedIds = [
            ...new Set(
              (progressRows || [])
                .filter((row) => validLessonIds.has(row.lesson_id))
                .map((row) => row.lesson_id),
            ),
          ]

          setCompletedLessonIds(savedIds)

          const flattened = groupedChapters.flatMap((chapter) =>
            chapter.lessons.map((lesson) => ({
              ...lesson,
              chapterId: chapter.id,
            })),
          )

          const firstIncompleteIndex = flattened.findIndex(
            (lesson) => !savedIds.includes(lesson.id),
          )
          const initialIndex =
            firstIncompleteIndex === -1 ? 0 : firstIncompleteIndex

          setSelectedIndex(initialIndex)

          const initialExpanded = {}
          groupedChapters.forEach((chapter) => {
            initialExpanded[chapter.id] = chapter.lessons.some(
              (lesson) => lesson.id === flattened[initialIndex]?.id,
            )
          })

          if (firstIncompleteIndex === -1 && groupedChapters[0]) {
            initialExpanded[groupedChapters[0].id] = true
          }

          setExpandedChapters(initialExpanded)
        } catch (error) {
          console.error('Learning page error:', error)
          if (mounted) {
            setPageError(
              error.message || 'Unable to load your course. Please try again.',
            )
          }
        } finally {
          if (mounted) setLoading(false)
        }
      }

      loadCourse()

      return () => {
        mounted = false
      }
    }, [courseId, navigate])

    const selectLesson = (index) => {
      if (index < 0 || index >= allLessons.length) return

      setSelectedIndex(index)
      setSaveMessage('')

      const lesson = allLessons[index]
      setExpandedChapters((previous) => ({
        ...previous,
        [lesson.chapterId]: true,
      }))

      setSidebarOpen(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const toggleChapter = (chapterId) => {
      setExpandedChapters((previous) => ({
        ...previous,
        [chapterId]: !previous[chapterId],
      }))
    }

    
const markLessonComplete = async () => {
  if (!userId || !courseId || !selectedLesson?.id || saving) return
  if (completedLessonIds.includes(selectedLesson.id)) return

  setSaving(true)
  setSaveMessage('')
  setPageError('')

  try {
    const { error: lessonError } = await supabase
      .from('lesson_progress')
      .upsert(
        {
          user_id: userId,
          course_id: courseId,
          lesson_id: selectedLesson.id,
          completed: true,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,course_id,lesson_id' },
      )

    if (lessonError) throw lessonError

    const updatedIds = [
      ...new Set([...completedLessonIds, selectedLesson.id]),
    ]

    const updatedProgress = allLessons.length
      ? Math.min(
          100,
          Math.round((updatedIds.length / allLessons.length) * 100),
        )
      : 0

    const { error: enrollmentError } = await supabase
      .from('enrollments')
      .update({ progress: updatedProgress })
      .eq('user_id', userId)
      .eq('course_id', courseId)

    if (enrollmentError) throw enrollmentError

    setCompletedLessonIds(updatedIds)

    await createLearningNotification({
      userId,
      title: 'Lesson Completed',
      message: `You completed "${selectedLesson.title}" in ${course.title}.`,
      type: 'lesson',
    })

    if (updatedProgress === 100) {
      await createLearningNotification({
        userId,
        title: 'Course Completed',
        message: `Congratulations! You have completed the course "${course.title}".`,
        type: 'course',
      })

      setSaveMessage('Congratulations! You have completed the entire course.')
    } else {
      setSaveMessage('Lesson completed successfully.')
    }

    if (selectedIndex < allLessons.length - 1) {
      window.setTimeout(() => selectLesson(selectedIndex + 1), 700)
    }
  } catch (error) {
    console.error('Progress update error:', error)
    setPageError(
      error.message || 'Unable to save lesson progress. Please try again.',
    )
  } finally {
    setSaving(false)
  }
}


    if (loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <div className="text-center">
            <LoaderCircle size={38} className="mx-auto animate-spin text-indigo-600" />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Preparing your classroom...
            </p>
          </div>
        </div>
      )
    }

    if (pageError && !course) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
          <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <AlertCircle className="mx-auto text-red-500" size={35} />
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              Unable to open course
            </h2>
            <p className="mt-2 text-sm text-slate-500">{pageError}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )
    }

    if (!course) return null

    const isCompleted = selectedLesson
      ? completedLessonIds.includes(selectedLesson.id)
      : false

    const youtubeEmbedUrl = getYoutubeEmbedUrl(selectedLesson?.videoUrl)
    const isDirectVideo =
      selectedLesson?.videoUrl && !youtubeEmbedUrl

    // Retain quizzes from the previous built-in lessons where their IDs match.
    
    return (
      <div className="learn-compact min-h-screen bg-slate-50 text-slate-800">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="flex h-[70px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open course menu"
              >
                <Menu size={20} />
              </button>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <GraduationCap size={22} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-indigo-950">EduSphere</p>
                <p className="hidden text-xs text-slate-500 sm:block">Learning Classroom</p>
              </div>
            </div>

            <div className="hidden max-w-[360px] flex-1 px-6 md:block">
              <p className="truncate text-center text-sm font-semibold text-slate-700">
                {course.title}
              </p>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
          </div>
        </header>

        <div className="flex min-h-[calc(100vh-70px)]">
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close course menu"
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
            />
          )}

          <aside
            className={`fixed inset-y-0 left-0 z-40 flex w-[min(88vw,360px)] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:sticky lg:top-[70px] lg:z-10 lg:h-[calc(100vh-70px)] lg:w-[340px] lg:shrink-0 lg:translate-x-0 ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            <div className="border-b border-slate-100 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Your Course
                </span>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                  aria-label="Close menu"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="mt-3 text-base font-bold leading-6 text-slate-900">
                {course.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {course.category} · {course.instructor}
              </p>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Course Progress</span>
                <span className="text-sm font-bold text-indigo-700">{progress}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {completedCount} of {allLessons.length} lessons completed
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <p className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Course Content
              </p>

              {chapters.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center">
                  <BookOpen className="mx-auto text-slate-400" size={25} />
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No lessons published yet
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Your instructor has not published course lessons yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {chapters.map((chapter, chapterIndex) => {
                    const isExpanded = expandedChapters[chapter.id]
                    const chapterCompleted = chapter.lessons.filter((lesson) =>
                      completedLessonIds.includes(lesson.id),
                    ).length

                    return (
                      <div key={chapter.id} className="overflow-hidden rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => toggleChapter(chapter.id)}
                          className="flex w-full items-center justify-between gap-3 bg-slate-50 px-3 py-3 text-left transition hover:bg-indigo-50"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-indigo-700 shadow-sm">
                              {chapterIndex + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-800">{chapter.title}</p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {chapterCompleted}/{chapter.lessons.length} completed
                              </p>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronDown size={17} className="shrink-0 text-slate-500" />
                          ) : (
                            <ChevronRight size={17} className="shrink-0 text-slate-500" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="space-y-1 p-2">
                            {chapter.lessons.length === 0 ? (
                              <p className="px-3 py-2 text-xs text-slate-400">No published lessons</p>
                            ) : chapter.lessons.map((lesson) => {
                              const lessonIndex = allLessons.findIndex((item) => item.id === lesson.id)
                              const active = selectedLesson?.id === lesson.id
                              const completed = completedLessonIds.includes(lesson.id)

                              return (
                                <button
                                  type="button"
                                  key={lesson.id}
                                  onClick={() => selectLesson(lessonIndex)}
                                  className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition ${
                                    active ? 'bg-indigo-50 text-indigo-800' : 'text-slate-600 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="shrink-0">
                                    {completed ? (
                                      <CheckCircle2 size={18} className="text-green-600" />
                                    ) : active ? (
                                      <Play size={18} className="fill-indigo-600 text-indigo-600" />
                                    ) : (
                                      <Circle size={18} className="text-slate-300" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className={`text-sm font-medium ${active ? 'text-indigo-800' : 'text-slate-700'}`}>
                                      {lesson.title}
                                    </p>
                                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                                      <Clock3 size={12} />
                                      {lesson.duration}
                                    </p>
                                  </div>
                                  {active && <ChevronRight size={16} className="shrink-0 text-indigo-600" />}
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 p-4">
              <div className="flex items-center gap-3 rounded-xl bg-indigo-50 p-3">
                <ShieldCheck className="shrink-0 text-indigo-600" size={22} />
                <div>
                  <p className="text-xs font-bold text-indigo-900">Your Learning Journey</p>
                  <p className="mt-1 text-[11px] text-indigo-700">
                    Your progress is saved automatically.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <div className="mx-auto max-w-5xl">
              {selectedLesson ? (
                <>
                  <div className="mb-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                        {selectedLesson.chapterTitle}
                      </span>
                      {isCompleted && (
                        <span className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          <CheckCircle2 size={13} />
                          Completed
                        </span>
                      )}
                    </div>

                    <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-indigo-950 sm:text-3xl">
                      {selectedLesson.title}
                    </h1>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-2">
                        <Clock3 size={16} />
                        {selectedLesson.duration}
                      </span>
                      <span className="flex items-center gap-2">
                        <BookOpen size={16} />
                        Lesson {selectedIndex + 1} of {allLessons.length}
                      </span>
                    </div>
                  </div>

                  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-slate-950">
                      {youtubeEmbedUrl ? (
                        <iframe
                          key={selectedLesson.id}
                          src={youtubeEmbedUrl}
                          title={selectedLesson.title}
                          className="h-full w-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      ) : isDirectVideo ? (
                        <video
                          key={selectedLesson.id}
                          controls
                          controlsList="nodownload"
                          className="h-full w-full"
                        >
                          <source src={selectedLesson.videoUrl} type="video/mp4" />
                          Your browser does not support video playback.
                        </video>
                      ) : (
                        <div className="px-5 text-center">
                          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white">
                            <Play size={30} />
                          </div>
                          <h3 className="mt-5 text-lg font-bold text-white">Video lesson coming soon</h3>
                          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                            This lesson will appear here once its video URL is added and published.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <ShieldCheck size={16} className="text-green-600" />
                        Your learning progress is saved securely
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{course.category}</span>
                    </div>
                  </section>

                  <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                        <BookOpen size={20} />
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">Lesson Overview</h2>
                    </div>
                    <p className="mt-4 text-sm leading-7 text-slate-600">
                      {selectedLesson.description ||
                        'In this lesson, you will learn important concepts and practical knowledge related to this topic.'}
                    </p>
                  </section>


{courseCompleted && (
  <section className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6">
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
        <CheckCircle2 size={26} />
      </div>

      <div>
        <h2 className="text-lg font-bold text-green-900">
          Course Completed!
        </h2>
        <p className="mt-2 text-sm leading-6 text-green-800">
          Congratulations! You have successfully completed all lessons
          in {course.title}.
        </p>
        <p className="mt-3 text-sm font-bold text-green-700">
          Final Progress: 100%
        </p>
      </div>
    </div>
  </section>
)}

                  <LessonQuiz
  key={selectedLesson.id}
  userId={userId}
  courseId={courseId}
  lessonId={selectedLesson.id}
/>

                  {pageError && (
                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      <AlertCircle size={18} className="mt-0.5 shrink-0" />
                      <p>{pageError}</p>
                    </div>
                  )}

                  {saveMessage && (
                    <div className="mt-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                      <CheckCircle2 size={18} />
                      {saveMessage}
                    </div>
                  )}

                  <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                      <div>
                        <h2 className="font-bold text-slate-900">Complete this lesson</h2>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          Mark this lesson as completed to update your course progress.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={markLessonComplete}
                        disabled={isCompleted || saving}
                        className={`flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                          isCompleted
                            ? 'cursor-default bg-green-50 text-green-700'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60'
                        }`}
                      >
                        {saving ? (
                          <>
                            <LoaderCircle size={17} className="animate-spin" />
                            Saving...
                          </>
                        ) : isCompleted ? (
                          <>
                            <CheckCircle2 size={18} />
                            Lesson Completed
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={18} />
                            Mark as Complete
                          </>
                        )}
                      </button>
                    </div>
                  </section>

                  <div className="mt-6 flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
                    <button
                      type="button"
                      onClick={() => selectLesson(selectedIndex - 1)}
                      disabled={selectedIndex === 0}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowLeft size={17} />
                      Previous Lesson
                    </button>

                    {selectedIndex < allLessons.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => selectLesson(selectedIndex + 1)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Next Lesson
                        <ArrowRight size={17} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                      >
                        Finish Course
                        <CheckCircle2 size={17} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center sm:p-12">
                  <BookOpen className="mx-auto text-indigo-500" size={38} />
                  <h1 className="mt-4 text-xl font-bold text-slate-900">Course content is being prepared</h1>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    There are no published lessons in this course yet. Please check again after the instructor publishes the content.
                  </p>
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Back to Dashboard
                  </button>
                </div>
              )}

              <div className="mt-8 flex items-start gap-3 rounded-xl bg-slate-100 p-4">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-indigo-600" />
                <p className="text-xs leading-6 text-slate-500">
                  Your completed lessons and course progress are connected to your account.
                  You can return to your dashboard anytime to continue learning.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  export default LearnCourse
