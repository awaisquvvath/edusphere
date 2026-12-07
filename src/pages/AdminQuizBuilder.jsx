
import { useCallback, useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { supabase } from '../lib/supabaseClient'
import {
  Menu,
  RefreshCw,
  BookOpen,
  Layers3,
  CircleHelp,
  Plus,
  Trash2,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react'

export default function AdminQuizBuilder() {
  const [mobileMenu, setMobileMenu] = useState(false)

  const [courses, setCourses] = useState([])
  const [lessons, setLessons] = useState([])
  const [questions, setQuestions] = useState([])

  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedLesson, setSelectedLesson] = useState('')

  const [quiz, setQuiz] = useState(null)
  const [quizTitle, setQuizTitle] = useState('Lesson Quiz')

  const [questionText, setQuestionText] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctAnswer, setCorrectAnswer] = useState(0)

  const [loading, setLoading] = useState(true)
  const [loadingLessons, setLoadingLessons] = useState(false)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  const showMessage = (text, type = 'success') => {
    setMessage(text)
    setMessageType(type)
    window.setTimeout(() => setMessage(''), 3500)
  }

  const loadCourses = useCallback(async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('id, title')
      .order('created_at', { ascending: false })

    if (error) {
      showMessage(error.message, 'error')
      return
    }

    setCourses(data || [])
  }, [])

  const loadLessons = useCallback(async (courseId) => {
    if (!courseId) {
      setLessons([])
      return
    }

    setLoadingLessons(true)

    const { data, error } = await supabase
      .from('course_lessons')
      .select('id, title, section_id, position, is_published')
      .eq('course_id', courseId)
      .order('position', { ascending: true })

    if (error) {
      showMessage(error.message, 'error')
      setLessons([])
    } else {
      setLessons(data || [])
    }

    setLoadingLessons(false)
  }, [])

  const loadQuiz = useCallback(async (lessonId) => {
    if (!lessonId) {
      setQuiz(null)
      setQuestions([])
      setQuizTitle('Lesson Quiz')
      return
    }

    setLoadingQuiz(true)

    try {
      const { data: quizData, error: quizError } = await supabase
        .from('lesson_quizzes')
        .select('*')
        .eq('lesson_id', lessonId)
        .maybeSingle()

      if (quizError) throw quizError

      if (!quizData) {
        setQuiz(null)
        setQuestions([])
        setQuizTitle('Lesson Quiz')
        setLoadingQuiz(false)
        return
      }

      setQuiz(quizData)
      setQuizTitle(quizData.title || 'Lesson Quiz')

      const { data: questionData, error: questionError } = await supabase
        .from('lesson_quiz_questions')
        .select('*')
        .eq('quiz_id', quizData.id)
        .order('position', { ascending: true })

      if (questionError) throw questionError

      const questionIds = (questionData || []).map((item) => item.id)

      let answerData = []

      if (questionIds.length > 0) {
        const { data, error } = await supabase
          .from('lesson_quiz_answers')
          .select('question_id, correct_answer')
          .in('question_id', questionIds)

        if (error) throw error
        answerData = data || []
      }

      const combined = (questionData || []).map((item) => {
        const answer = answerData.find(
          (entry) => entry.question_id === item.id
        )

        return {
          ...item,
          options: Array.isArray(item.options) ? item.options : ['', '', '', ''],
          correct_answer: answer?.correct_answer ?? 0,
        }
      })

      setQuestions(combined)
    } catch (error) {
      showMessage(error.message || 'Unable to load quiz.', 'error')
    }

    setLoadingQuiz(false)
  }, [])

  useEffect(() => {
    const initialize = async () => {
      setLoading(true)
      await loadCourses()
      setLoading(false)
    }

    initialize()
  }, [loadCourses])

  useEffect(() => {
    if (selectedCourse) {
      loadLessons(selectedCourse)
    } else {
      setLessons([])
    }
  }, [selectedCourse, loadLessons])

  useEffect(() => {
    if (selectedLesson) {
      loadQuiz(selectedLesson)
    } else {
      setQuiz(null)
      setQuestions([])
      setQuizTitle('Lesson Quiz')
    }
  }, [selectedLesson, loadQuiz])

  const refreshPage = async () => {
    setLoading(true)

    await loadCourses()

    if (selectedCourse) {
      const { data, error } = await supabase
        .from('course_lessons')
        .select('id, title, section_id, position, is_published')
        .eq('course_id', selectedCourse)
        .order('position', { ascending: true })

      if (!error) setLessons(data || [])
    }

    if (selectedLesson) {
      await loadQuiz(selectedLesson)
    }

    setLoading(false)
  }

  const getOrCreateQuiz = async () => {
    if (!selectedCourse || !selectedLesson) {
      showMessage('Please select a course and lesson first.', 'error')
      return null
    }

    if (quiz?.id) return quiz

    const { data, error } = await supabase
      .from('lesson_quizzes')
      .upsert(
        {
          course_id: selectedCourse,
          lesson_id: selectedLesson,
          title: quizTitle.trim() || 'Lesson Quiz',
          is_published: false,
        },
        { onConflict: 'lesson_id' }
      )
      .select()
      .single()

    if (error) {
      showMessage(error.message, 'error')
      return null
    }

    setQuiz(data)
    return data
  }

  const saveTitle = async () => {
    if (!selectedCourse || !selectedLesson) {
      showMessage('Please select a course and lesson first.', 'error')
      return
    }

    setSaving(true)

    const currentQuiz = await getOrCreateQuiz()

    if (!currentQuiz) {
      setSaving(false)
      return
    }

    const { data, error } = await supabase
      .from('lesson_quizzes')
      .update({ title: quizTitle.trim() || 'Lesson Quiz' })
      .eq('id', currentQuiz.id)
      .select()
      .single()

    if (error) {
      showMessage(error.message, 'error')
    } else {
      setQuiz(data)
      showMessage('Quiz title saved successfully.')
    }

    setSaving(false)
  }

  const addQuestion = async () => {
    if (!questionText.trim()) {
      showMessage('Please write your question.', 'error')
      return
    }

    if (options.some((option) => !option.trim())) {
      showMessage('Please fill in all four answer options.', 'error')
      return
    }

    if (!selectedCourse || !selectedLesson) {
      showMessage('Please select a course and lesson first.', 'error')
      return
    }

    setSaving(true)

    const currentQuiz = await getOrCreateQuiz()

    if (!currentQuiz) {
      setSaving(false)
      return
    }

    const { data: newQuestion, error: questionError } = await supabase
      .from('lesson_quiz_questions')
      .insert({
        quiz_id: currentQuiz.id,
        question: questionText.trim(),
        options: options.map((option) => option.trim()),
        position: questions.length,
      })
      .select()
      .single()

    if (questionError) {
      showMessage(questionError.message, 'error')
      setSaving(false)
      return
    }

    const { error: answerError } = await supabase
      .from('lesson_quiz_answers')
      .insert({
        question_id: newQuestion.id,
        correct_answer: correctAnswer,
      })

    if (answerError) {
      await supabase
        .from('lesson_quiz_questions')
        .delete()
        .eq('id', newQuestion.id)

      showMessage(answerError.message, 'error')
      setSaving(false)
      return
    }

    setQuestionText('')
    setOptions(['', '', '', ''])
    setCorrectAnswer(0)

    await loadQuiz(selectedLesson)

    showMessage('Question added successfully.')
    setSaving(false)
  }

  const deleteQuestion = async (questionId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this question?'
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('lesson_quiz_questions')
      .delete()
      .eq('id', questionId)

    if (error) {
      showMessage(error.message, 'error')
      return
    }

    await loadQuiz(selectedLesson)
    showMessage('Question deleted successfully.')
  }

  const togglePublish = async () => {
    if (!quiz?.id) {
      showMessage('Save the quiz and add questions before publishing.', 'error')
      return
    }

    if (!quiz.is_published && questions.length === 0) {
      showMessage('Add at least one question before publishing.', 'error')
      return
    }

    const { data, error } = await supabase
      .from('lesson_quizzes')
      .update({ is_published: !quiz.is_published })
      .eq('id', quiz.id)
      .select()
      .single()

    if (error) {
      showMessage(error.message, 'error')
      return
    }

    setQuiz(data)
    showMessage(
      data.is_published ? 'Quiz published successfully.' : 'Quiz unpublished.'
    )
  }

  const updateOption = (index, value) => {
    setOptions((previous) =>
      previous.map((option, optionIndex) =>
        optionIndex === index ? value : option
      )
    )
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50">
      <AdminSidebar
        active="quiz"
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="min-h-screen w-full min-w-0 overflow-x-hidden lg:ml-72 lg:w-auto">
        <header className="sticky top-0 z-30 flex h-16 w-full min-w-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                Quiz Builder
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Create and manage lesson quizzes
              </p>
            </div>
          </div>

          <button
            onClick={refreshPage}
            disabled={loading}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <div className="mx-auto w-full min-w-0 max-w-6xl space-y-6 overflow-x-hidden p-4 sm:p-8">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-bold tracking-widest text-indigo-600">
              QUIZ MANAGEMENT
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Build your lesson quiz
            </h2>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Select a course and lesson, then create multiple-choice questions.
            </p>
          </div>

          {message && (
            <div
              className={`flex min-w-0 items-start gap-3 rounded-xl border p-4 text-sm ${
                messageType === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}
            >
              {messageType === 'error' ? (
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              )}
              <p className="min-w-0 flex-1 break-words">{message}</p>
              <button
                onClick={() => setMessage('')}
                className="shrink-0"
                aria-label="Dismiss message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          <section className="grid min-w-0 grid-cols-1 gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <BookOpen size={17} className="text-indigo-600" />
                Select course
              </label>

              <select
                value={selectedCourse}
                onChange={(event) => {
                  setSelectedCourse(event.target.value)
                  setSelectedLesson('')
                  setQuiz(null)
                  setQuestions([])
                }}
                className="block w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Choose a course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-0">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Layers3 size={17} className="text-indigo-600" />
                Select lesson
              </label>

              <select
                value={selectedLesson}
                onChange={(event) => setSelectedLesson(event.target.value)}
                disabled={!selectedCourse || loadingLessons}
                className="block w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">
                  {loadingLessons
                    ? 'Loading lessons...'
                    : selectedCourse
                      ? 'Choose a lesson'
                      : 'Select a course first'}
                </option>

                {lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {!selectedCourse || !selectedLesson ? (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <CircleHelp size={27} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Select a course and lesson
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Choose the course and lesson above to start creating your quiz.
              </p>
            </section>
          ) : loadingQuiz ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading quiz...
            </div>
          ) : (
            <>
              <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <CircleHelp size={22} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold text-slate-900">
                        Quiz settings
                      </h3>
                      <p className="text-sm text-slate-500">
                        Set the title and publishing status.
                      </p>
                    </div>
                  </div>

                  {quiz && (
                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                        quiz.is_published
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {quiz.is_published ? 'Published' : 'Draft'}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Quiz title
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(event) => setQuizTitle(event.target.value)}
                    placeholder="Enter quiz title"
                    className="block w-full min-w-0 max-w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    onClick={saveTitle}
                    disabled={saving}
                    className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {saving ? 'Saving...' : 'Save Title'}
                  </button>

                  <button
                    onClick={togglePublish}
                    disabled={saving || !quiz}
                    className={`flex min-w-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      quiz?.is_published
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {quiz?.is_published ? (
                      <>
                        <EyeOff size={18} />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye size={18} />
                        Publish
                      </>
                    )}
                  </button>
                </div>
              </section>

              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-6 flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Plus size={23} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      Add question
                    </h3>
                    <p className="text-sm text-slate-500">
                      Create a multiple-choice question.
                    </p>
                  </div>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Question
                  </label>
                  <textarea
                    rows={3}
                    value={questionText}
                    onChange={(event) => setQuestionText(event.target.value)}
                    placeholder="Write your question here..."
                    className="block min-h-28 w-full min-w-0 max-w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="mt-6 min-w-0">
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Answer options
                  </label>

                  <div className="space-y-3">
                    {options.map((option, index) => (
                      <label
                        key={index}
                        className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 transition sm:gap-4 sm:p-4 ${
                          correctAnswer === index
                            ? 'border-emerald-300 bg-emerald-50'
                            : 'border-slate-200 bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="correctAnswer"
                          checked={correctAnswer === index}
                          onChange={() => setCorrectAnswer(index)}
                          className="h-5 w-5 shrink-0 accent-emerald-600"
                        />

                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-slate-600">
                          {String.fromCharCode(65 + index)}
                        </span>

                        <input
                          type="text"
                          value={option}
                          onChange={(event) =>
                            updateOption(index, event.target.value)
                          }
                          placeholder={`Enter option ${index + 1}`}
                          className="block w-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                        />
                      </label>
                    ))}
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Select the radio button beside the correct answer.
                  </p>
                </div>

                <button
                  onClick={addQuestion}
                  disabled={saving}
                  className="mt-6 flex w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={20} />
                  {saving ? 'Saving...' : 'Add Question'}
                </button>
              </section>

              <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      Quiz questions
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {questions.length} question
                      {questions.length === 1 ? '' : 's'} added
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">
                    {questions.length}
                  </span>
                </div>

                {questions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
                    <CircleHelp
                      size={28}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="text-sm font-semibold text-slate-700">
                      No questions added yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Your questions will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="min-w-0 rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex min-w-0 items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                              {index + 1}
                            </span>
                            <p className="min-w-0 break-words pt-1 text-sm font-semibold text-slate-800">
                              {question.question}
                            </p>
                          </div>

                          <button
                            onClick={() => deleteQuestion(question.id)}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete question"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="mt-4 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className={`flex min-w-0 items-start gap-2 rounded-lg px-3 py-2 text-sm ${
                                question.correct_answer === optionIndex
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-slate-50 text-slate-600'
                              }`}
                            >
                              <span className="shrink-0 font-bold">
                                {String.fromCharCode(65 + optionIndex)}.
                              </span>
                              <span className="min-w-0 break-words">
                                {option}
                              </span>
                              {question.correct_answer === optionIndex && (
                                <CheckCircle2
                                  size={16}
                                  className="ml-auto shrink-0"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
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
