
import { Link } from 'react-router-dom'
import {
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ArrowRight,
  Heart,
  Globe,
  MessageCircle,
} from 'lucide-react'

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 sm:grid-cols-2 lg:grid-cols-4">

        {/* BRAND */}
        <div>
          <Link to="/" className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-700 text-white">
              <GraduationCap size={27} />
            </div>

            <span className="text-2xl font-extrabold text-indigo-950">
              Edu<span className="text-indigo-700">Sphere.</span>
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-7 text-slate-500">
            Empowering learners with quality education, expert instructors,
            and flexible online learning opportunities.
          </p>

          <div className="mt-6 flex gap-3">
            {[Globe, MessageCircle, Mail].map((Icon, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 p-2.5 text-slate-500"
              >
                <Icon size={17} />
              </div>
            ))}
          </div>
        </div>

        {/* QUICK LINKS */}
        <div>
          <h3 className="mb-6 text-lg font-bold text-indigo-950">
            Quick Links
          </h3>

          <ul className="space-y-4 text-sm text-slate-500">
            <li><Link to="/" className="hover:text-indigo-700">Home</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-700">All Courses</Link></li>
            <li><Link to="/about" className="hover:text-indigo-700">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-indigo-700">Contact Us</Link></li>
            <li><Link to="/register" className="hover:text-indigo-700">Join EduSphere</Link></li>
            <li><Link to="/verify-certificate" className="hover:text-indigo-700">Verify Certificate</Link></li>
          </ul>
        </div>

        {/* LEARNING */}
        <div>
          <h3 className="mb-6 text-lg font-bold text-indigo-950">
            Learning
          </h3>

          <ul className="space-y-4 text-sm text-slate-500">
            <li><Link to="/courses" className="hover:text-indigo-700">Web Development</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-700">Business Skills</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-700">UI/UX Design</Link></li>
            <li><Link to="/courses" className="hover:text-indigo-700">Language Learning</Link></li>
          </ul>
        </div>

        {/* CONTACT */}
        <div>
          <h3 className="mb-6 text-lg font-bold text-indigo-950">
            Get In Touch
          </h3>

          <ul className="space-y-5 text-sm text-slate-500">
            <li className="flex items-start gap-3">
              <Mail size={19} className="shrink-0 text-indigo-700" />
              <span>info@edusphere.com</span>
            </li>

            <li className="flex items-start gap-3">
              <Phone size={19} className="shrink-0 text-indigo-700" />
              <span>+91 00000 00000</span>
            </li>

            <li className="flex items-start gap-3">
              <MapPin size={19} className="shrink-0 text-indigo-700" />
              <span>India</span>
            </li>
          </ul>

          <Link
            to="/contact"
            className="mt-6 inline-flex items-center gap-2 font-bold text-indigo-700 hover:text-indigo-900"
          >
            Contact Us <ArrowRight size={17} />
          </Link>
        </div>

      </div>

      {/* BOTTOM BAR */}
      <div className="border-t border-slate-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center sm:flex-row">

          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} EduSphere. All rights reserved.
          </p>

          <p className="flex items-center gap-1 text-sm text-slate-500">
            Made with
            <Heart size={15} className="fill-red-500 text-red-500" />
            for learners
          </p>

        </div>
      </div>
    </footer>
  )
}

export default Footer
