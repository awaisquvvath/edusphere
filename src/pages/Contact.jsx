
import { useState } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  MessageCircle,
  Headphones,
  CheckCircle,
} from 'lucide-react'

function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })

  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Demo only: actual message delivery will be connected later.
    setSubmitted(true)

    setForm({
      name: '',
      email: '',
      subject: '',
      message: '',
    })
  }

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email Us',
      value: 'support@edusphere.com',
      description: 'Send us your questions anytime.',
    },
    {
      icon: Phone,
      title: 'Call Us',
      value: '+91 00000 00000',
      description: 'Contact our support team.',
    },
    {
      icon: MapPin,
      title: 'Our Location',
      value: 'India',
      description: 'Serving learners worldwide.',
    },
    {
      icon: Clock,
      title: 'Working Hours',
      value: 'Mon - Sat',
      description: '9:00 AM - 6:00 PM',
    },
  ]

  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <section className="border-b border-slate-100 bg-indigo-50/60">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center md:px-8 md:py-20">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm">
            <MessageCircle size={32} />
          </div>

          <p className="font-bold text-indigo-600">
            CONTACT EDUSPHERE
          </p>

          <h1 className="mt-3 text-4xl font-extrabold text-slate-900 md:text-5xl">
            Let's Start a Conversation
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
            Have a question about our courses or need help?
            Our team is here to assist you.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {contactInfo.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 p-6 transition hover:border-indigo-200 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <item.icon size={24} />
              </div>

              <h3 className="font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 break-words font-semibold text-indigo-600">
                {item.value}
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {item.description}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* Form */}
      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:px-8">

          <div>
            <p className="font-bold text-indigo-600">
              GET IN TOUCH
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 md:text-4xl">
              We'd Love to Hear From You
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Whether you want to know more about a course,
              have a technical question or want to share feedback,
              send us a message.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <Headphones size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Student Support
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Get assistance with courses, enrollment and
                    your learning experience.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                  <MessageCircle size={23} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    General Enquiries
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Share your ideas, suggestions and questions
                    with our team.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

            <h2 className="text-2xl font-bold text-slate-900">
              Send Us a Message
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Fill in the form and share your message.
            </p>

            {submitted && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                <CheckCircle size={20} />
                Demo submission received. Message delivery will be enabled later.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Subject
                </label>

                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Your Message
                </label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows={5}
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 font-bold text-white transition hover:bg-indigo-700"
              >
                Send Message <Send size={18} />
              </button>

            </form>
          </div>

        </div>
      </section>

    </div>
  )
}

export default Contact
