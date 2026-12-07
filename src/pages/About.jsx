
import { Link } from 'react-router-dom'
import {
  GraduationCap,
  Users,
  BookOpen,
  Award,
  Target,
  Eye,
  Heart,
  ArrowRight,
  CheckCircle,
  Lightbulb,
  Globe,
} from 'lucide-react'

function About() {
  const stats = [
    { value: '10+', label: 'Expert Courses', icon: BookOpen },
    { value: '500+', label: 'Learning Students', icon: Users },
    { value: '20+', label: 'Expert Instructors', icon: GraduationCap },
    { value: '95%', label: 'Student Satisfaction', icon: Award },
  ]

  const values = [
    {
      icon: Target,
      title: 'Quality Education',
      description:
        'We focus on delivering structured, practical and valuable learning experiences.',
    },
    {
      icon: Lightbulb,
      title: 'Practical Learning',
      description:
        'Our goal is to help learners develop useful knowledge and real-world skills.',
    },
    {
      icon: Heart,
      title: 'Student First',
      description:
        'We believe every learner deserves support, flexibility and an opportunity to grow.',
    },
    {
      icon: Globe,
      title: 'Learning for Everyone',
      description:
        'We aim to make quality educational opportunities accessible to learners everywhere.',
    },
  ]

  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <section className="border-b border-slate-100 bg-indigo-50/60">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">

          <div>
            <p className="mb-4 inline-block rounded-full bg-white px-4 py-2 text-sm font-bold text-indigo-600">
              ABOUT EDUSPHERE
            </p>

            <h1 className="text-4xl font-extrabold leading-tight text-slate-900 md:text-5xl">
              Education That
              <span className="block text-indigo-600">
                Moves You Forward
              </span>
            </h1>

            <p className="mt-6 max-w-xl leading-8 text-slate-600">
              EduSphere is an online learning platform designed to help
              students develop knowledge, build practical skills and
              move confidently towards their goals.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-bold text-white hover:bg-indigo-700"
              >
                Explore Courses <ArrowRight size={18} />
              </Link>

              <Link
                to="/contact"
                className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="relative flex h-72 w-full max-w-md items-center justify-center rounded-[40px] border border-indigo-100 bg-white shadow-sm md:h-96">

              <div className="absolute left-8 top-8 rounded-2xl bg-indigo-50 p-4 text-indigo-600">
                <BookOpen size={30} />
              </div>

              <div className="absolute right-8 top-12 rounded-2xl bg-indigo-50 p-4 text-indigo-600">
                <Award size={30} />
              </div>

              <div className="flex h-40 w-40 items-center justify-center rounded-[35px] bg-indigo-600 text-white shadow-xl shadow-indigo-200 md:h-48 md:w-48">
                <GraduationCap size={105} strokeWidth={1.3} />
              </div>

              <div className="absolute bottom-8 left-8 rounded-2xl bg-indigo-50 p-4 text-indigo-600">
                <Lightbulb size={30} />
              </div>

              <div className="absolute bottom-8 right-8 rounded-2xl bg-indigo-50 p-4 text-indigo-600">
                <Globe size={30} />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Statistics */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">

          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 p-6 text-center transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <item.icon size={24} />
              </div>

              <h2 className="mt-4 text-3xl font-extrabold text-slate-900">
                {item.value}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {item.label}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Mission */}
      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-2 md:px-8">

          <div className="rounded-3xl border border-slate-200 bg-white p-8 md:p-10">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Target size={30} />
            </div>

            <h2 className="text-2xl font-bold text-slate-900">
              Our Mission
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Our mission is to provide accessible, engaging and
              meaningful online education that helps learners gain
              knowledge and develop skills for their future.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-8 md:p-10">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Eye size={30} />
            </div>

            <h2 className="text-2xl font-bold text-slate-900">
              Our Vision
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              We envision a world where anyone can access quality
              learning opportunities, discover their potential and
              achieve their educational goals.
            </p>
          </div>

        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="font-bold text-indigo-600">WHAT WE BELIEVE</p>

          <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
            The Values Behind EduSphere
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            Our values guide the way we create learning experiences
            and support students.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <item.icon size={27} />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why EduSphere */}
      <section className="border-y border-slate-100 bg-indigo-50/50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8">

          <div>
            <p className="font-bold text-indigo-600">WHY EDUSPHERE?</p>

            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-slate-900 md:text-4xl">
              A Better Way to Learn and Grow
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Learning should be clear, flexible and meaningful.
              We want to make the learning journey easier through
              structured courses and practical knowledge.
            </p>
          </div>

          <div className="space-y-5">
            {[
              'Learn at your own pace',
              'Structured course curriculum',
              'Practical learning approach',
              'Learn from experienced instructors',
              'Flexible online learning',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                <CheckCircle size={21} className="shrink-0 text-green-600" />
                <span className="font-semibold text-slate-700">{item}</span>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="rounded-3xl bg-indigo-600 px-6 py-14 text-center text-white md:px-12">
          <GraduationCap size={55} className="mx-auto mb-5" />

          <h2 className="text-3xl font-extrabold md:text-4xl">
            Ready to Start Learning?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-indigo-100">
            Discover courses, develop new skills and take your
            next step with EduSphere.
          </p>

          <Link
            to="/courses"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 transition hover:bg-indigo-50"
          >
            Browse Courses <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  )
}

export default About