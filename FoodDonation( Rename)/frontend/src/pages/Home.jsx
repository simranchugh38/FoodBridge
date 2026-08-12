import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiHeart, FiUsers, FiTruck, FiCheckCircle } from 'react-icons/fi';
import Navbar from '../components/common/Navbar';

const stats = [
  { value: '50,000+', label: 'Meals Served', icon: '🍽️' },
  { value: '1,200+', label: 'Donations', icon: '📦' },
  { value: '80+', label: 'NGO Partners', icon: '🤝' },
  { value: '500+', label: 'Active Donors', icon: '💚' },
];

const steps = [
  {
    icon: '📸',
    step: '01',
    title: 'List Your Food',
    desc: 'Donors post surplus food with details like quantity, type, and pickup location in seconds.',
  },
  {
    icon: '🏢',
    step: '02',
    title: 'NGO Accepts',
    desc: 'Verified NGOs browse available donations and accept ones they can collect.',
  },
  {
    icon: '🚴',
    step: '03',
    title: 'Pickup & Deliver',
    desc: 'Volunteers coordinate pickup and ensure food reaches those who need it most.',
  },
  {
    icon: '🌟',
    step: '04',
    title: 'Make an Impact',
    desc: 'Track your contribution. Every meal counts toward building a hunger-free community.',
  },
];

const testimonials = [
  {
    name: 'Priya Mehta',
    role: 'Restaurant Owner, Mumbai',
    avatar: 'P',
    text: 'FoodBridge transformed how we handle leftover food. Instead of throwing it away, we now feed over 100 families weekly. The platform is so simple to use.',
  },
  {
    name: 'Dr. Sanjay Kumar',
    role: 'Director, Feed India NGO',
    avatar: 'S',
    text: 'We have collected over 500 donations through FoodBridge. The verification system gives donors confidence and the real-time tracking is exceptional.',
  },
  {
    name: 'Ananya Patel',
    role: 'Volunteer, Bangalore',
    avatar: 'A',
    text: 'As a volunteer I am proud to be part of this mission. The app makes it easy to find pickups near me and track my deliveries.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-100 dark:bg-primary-900/20 rounded-full blur-3xl opacity-60" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-100 dark:bg-emerald-900/20 rounded-full blur-3xl opacity-40" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-sm font-semibold px-4 py-2 rounded-full mb-6">
                <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                Reducing food waste, feeding communities
              </div>

              <h1 className="font-display font-bold text-5xl lg:text-6xl xl:text-7xl text-gray-900 dark:text-white leading-tight mb-6">
                Bridge the Gap
                <br />
                <span className="text-primary-600">Feed More Lives</span>
              </h1>

              <p className="text-xl text-gray-600 dark:text-gray-400 leading-relaxed mb-8 max-w-lg">
                Connect surplus food from restaurants, events, and homes with NGOs and volunteers to ensure no meal goes to waste.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-3.5">
                  Start Donating <FiArrowRight />
                </Link>
                <Link to="/register?role=ngo" className="btn-secondary flex items-center gap-2 text-base px-8 py-3.5">
                  Register as NGO
                </Link>
              </div>

              <div className="mt-10 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {['R', 'A', 'M', 'P'].map((l, i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/40 border-2 border-white dark:border-gray-950 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold text-sm">
                      {l}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">500+ donors</span> already making a difference
                </p>
              </div>
            </div>

            {/* Hero visual */}
            <div className="hidden lg:flex justify-center items-center">
              <div className="relative w-full max-w-md">
                {/* Main card */}
                <div className="card shadow-2xl p-8 text-center">
                  <div className="text-8xl mb-4">🍱</div>
                  <h3 className="font-display font-bold text-2xl text-gray-900 dark:text-white mb-2">100+ Meals Available</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6">Fresh food waiting for pickup in your city</p>
                  <div className="space-y-3">
                    {['Biryani – 50 servings – Mumbai', 'Dal Rice – 30 servings – Delhi', 'Fruit Box – 20 servings – Pune'].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-left">
                        <FiCheckCircle className="text-primary-500 flex-shrink-0" />
                        <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating badges */}
                <div className="absolute -top-4 -right-4 bg-green-500 text-white text-xs font-bold px-3 py-2 rounded-full shadow-lg animate-pulse-slow">
                  ✓ Verified NGOs
                </div>
                <div className="absolute -bottom-4 -left-4 bg-blue-500 text-white text-xs font-bold px-3 py-2 rounded-full shadow-lg">
                  🚴 Live Tracking
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="bg-primary-600 dark:bg-primary-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center text-white">
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="font-display font-bold text-4xl lg:text-5xl mb-2">{stat.value}</div>
                <div className="text-primary-200 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-gray-900 dark:text-white mb-4">
              How FoodBridge Works
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Simple, transparent, and impactful — from surplus to serving in 4 easy steps
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div key={step.step} className="card relative group hover:shadow-lg transition-all duration-300">
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {step.step}
                </div>
                <div className="text-5xl mb-4">{step.icon}</div>
                <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who Can Join */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-gray-900 dark:text-white mb-4">
              Who Can Join?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                emoji: '🍳',
                title: 'Food Donors',
                desc: 'Restaurants, hotels, event organizers, or home cooks with surplus food. List your donations in minutes.',
                link: '/register?role=donor',
                cta: 'Become a Donor',
                color: 'green',
              },
              {
                emoji: '🏢',
                title: 'NGOs & Charities',
                desc: 'Registered NGOs can browse and accept available donations, manage pickups, and track impact.',
                link: '/register?role=ngo',
                cta: 'Register NGO',
                color: 'blue',
              },
              {
                emoji: '🚴',
                title: 'Volunteers',
                desc: 'Help bridge the physical gap. Accept pickup tasks, coordinate deliveries, and make a real difference.',
                link: '/register?role=volunteer',
                cta: 'Volunteer Now',
                color: 'purple',
              },
            ].map((item) => (
              <div key={item.title} className="card hover:shadow-xl transition-all duration-300 group">
                <div className="text-6xl mb-4">{item.emoji}</div>
                <h3 className="font-display font-bold text-2xl text-gray-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{item.desc}</p>
                <Link to={item.link} className="btn-primary w-full text-center block">
                  {item.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-gray-900 dark:text-white mb-4">
              Stories of Impact
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div key={t.name} className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center font-bold text-primary-600 dark:text-primary-400 text-lg">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{t.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{t.role}</p>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed italic">"{t.text}"</p>
                <div className="flex gap-1 mt-4">
                  {[1,2,3,4,5].map(s => <span key={s} className="text-yellow-400">★</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="card bg-gradient-to-br from-primary-600 to-primary-700 dark:from-primary-800 dark:to-primary-900 text-white p-12 rounded-3xl shadow-2xl">
            <div className="text-6xl mb-4">🌱</div>
            <h2 className="font-display font-bold text-4xl lg:text-5xl mb-4">
              Join the Movement
            </h2>
            <p className="text-primary-100 text-xl mb-8 max-w-2xl mx-auto">
              Every meal you share is a story of hope. Start making a difference today — it only takes a minute to sign up.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register" className="bg-white text-primary-600 font-bold px-8 py-3.5 rounded-xl hover:bg-primary-50 transition-colors">
                Get Started Free
              </Link>
              <Link to="/contact" className="bg-primary-500 text-white font-bold px-8 py-3.5 rounded-xl hover:bg-primary-400 transition-colors border border-primary-400">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🍽️</span>
                <span className="font-display font-bold text-white">FoodBridge</span>
              </div>
              <p className="text-sm leading-relaxed">Connecting food surplus with those in need. Building a hunger-free community together.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Platform</h4>
              <div className="space-y-2 text-sm">
                <Link to="/register?role=donor" className="block hover:text-white transition-colors">Donate Food</Link>
                <Link to="/register?role=ngo" className="block hover:text-white transition-colors">Register NGO</Link>
                <Link to="/register?role=volunteer" className="block hover:text-white transition-colors">Volunteer</Link>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Company</h4>
              <div className="space-y-2 text-sm">
                <Link to="/" className="block hover:text-white transition-colors">About Us</Link>
                <Link to="/contact" className="block hover:text-white transition-colors">Contact</Link>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Contact</h4>
              <div className="space-y-2 text-sm">
                <p>📧 support@foodbridge.com</p>
                <p>📞 +91 98765 43210</p>
                <p>📍 Mumbai, India</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-6 text-center text-sm">
            <p>© 2024 FoodBridge. Made with 💚 to fight hunger. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
