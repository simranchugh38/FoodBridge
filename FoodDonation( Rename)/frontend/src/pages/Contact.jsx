import React, { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiSend } from 'react-icons/fi';
import Navbar from '../components/common/Navbar';
import toast from 'react-hot-toast';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    // Simulate sending
    await new Promise(r => setTimeout(r, 1200));
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setForm({ name: '', email: '', subject: '', message: '' });
    setSending(false);
  };

  const contactInfo = [
    { icon: <FiMail className="text-primary-600" size={20} />, label: 'Email', value: 'support@foodbridge.com', href: 'mailto:support@foodbridge.com' },
    { icon: <FiPhone className="text-primary-600" size={20} />, label: 'Phone', value: '+91 98765 43210', href: 'tel:+919876543210' },
    { icon: <FiMapPin className="text-primary-600" size={20} />, label: 'Address', value: 'Mumbai, Maharashtra, India', href: null },
  ];

  const faqs = [
    { q: 'Who can donate food on FoodBridge?', a: 'Anyone with surplus food — restaurants, hotels, caterers, event organizers, and home cooks. Just register as a donor and list your food in minutes.' },
    { q: 'How do NGOs get verified?', a: 'NGOs submit their registration number during signup. Our admin team reviews and approves verified NGOs within 1–2 business days.' },
    { q: 'Is FoodBridge free to use?', a: 'Yes! FoodBridge is completely free for donors, NGOs, and volunteers. Our mission is to reduce food waste — not to make a profit.' },
    { q: 'How quickly must food be picked up?', a: 'Food should be picked up before the listed expiry time. We recommend listing donations at least 2–4 hours before expiry to allow sufficient pickup time.' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-24 pb-12 bg-gradient-to-br from-primary-50 to-emerald-50 dark:from-gray-900 dark:to-gray-950">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="font-display font-bold text-4xl lg:text-5xl text-gray-900 dark:text-white mb-4">Get In Touch</h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Have questions, feedback, or want to partner with us? We'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-10">
            {/* Contact Info */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-gray-900 dark:text-white mb-2">Contact Information</h2>
                <p className="text-gray-600 dark:text-gray-400">Reach out to us through any of these channels</p>
              </div>

              <div className="space-y-4">
                {contactInfo.map((item) => (
                  <div key={item.label} className="flex items-start gap-4 p-4 card hover:shadow-md transition-all">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">{item.label}</p>
                      {item.href ? (
                        <a href={item.href} className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                          {item.value}
                        </a>
                      ) : (
                        <p className="font-semibold text-gray-900 dark:text-white">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Social links */}
              <div className="card">
                <p className="font-semibold text-gray-900 dark:text-white mb-3">Follow Our Mission</p>
                <div className="flex gap-3">
                  {['Twitter', 'Instagram', 'LinkedIn', 'Facebook'].map(s => (
                    <button key={s} className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-900/30 dark:hover:text-primary-400 transition-all text-xs font-bold">
                      {s.charAt(0)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-3">
              <div className="card shadow-xl">
                <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-6">Send us a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Your Name</label>
                      <input name="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input" placeholder="Full name" required />
                    </div>
                    <div>
                      <label className="label">Email Address</label>
                      <input name="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input" placeholder="you@example.com" required />
                    </div>
                  </div>
                  <div>
                    <label className="label">Subject</label>
                    <select value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} className="input" required>
                      <option value="">Select a topic...</option>
                      <option value="general">General Inquiry</option>
                      <option value="donor">Donor Support</option>
                      <option value="ngo">NGO Partnership</option>
                      <option value="volunteer">Volunteering</option>
                      <option value="technical">Technical Issue</option>
                      <option value="feedback">Feedback</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Message</label>
                    <textarea
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      className="input"
                      rows={5}
                      placeholder="Tell us how we can help..."
                      required
                    />
                  </div>
                  <button type="submit" disabled={sending} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                    {sending ? (
                      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                    ) : (
                      <><FiSend size={16} /> Send Message</>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-display font-bold text-3xl text-gray-900 dark:text-white text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="card group">
                <summary className="flex items-center justify-between cursor-pointer font-semibold text-gray-900 dark:text-white list-none">
                  {faq.q}
                  <span className="text-primary-600 dark:text-primary-400 ml-4 flex-shrink-0 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-gray-600 dark:text-gray-400 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 py-8 text-center text-sm">
        <p>© 2024 FoodBridge. Made with 💚 to fight hunger.</p>
      </footer>
    </div>
  );
}
