import React from 'react';
import { Calendar, ArrowRight, Zap, Shield, Users, Star, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-64 h-64 md:w-96 md:h-96 bg-white/10 rounded-full blur-3xl animate-pulse -top-32 -left-32 md:-top-48 md:-left-48"></div>
        <div className="absolute w-64 h-64 md:w-96 md:h-96 bg-white/10 rounded-full blur-3xl animate-pulse -bottom-32 -right-32 md:-bottom-48 md:-right-48 animation-delay-2000"></div>
        <div className="absolute w-48 h-48 md:w-64 md:h-64 bg-white/10 rounded-full blur-3xl animate-pulse top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animation-delay-4000"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Hero Section */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 md:py-12">
          {/* Logo */}
          <div className="mb-6 md:mb-8 animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 md:w-24 md:h-24 bg-white/20 backdrop-blur-lg rounded-3xl transform hover:scale-110 transition duration-300 shadow-xl">
              <Sparkles className="text-white animate-pulse" size={32} />
            </div>
          </div>

          {/* Main Title */}
          <div className="text-center mb-8 md:mb-12 animate-fade-in">
            <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white mb-3 md:mb-6 tracking-tight leading-tight">
              IIIT KOTA
            </h1>
            
            <div className="relative inline-block mb-4 md:mb-6">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent animate-gradient px-4">
                TECHFEST 2026
              </h2>
              <div className="absolute -bottom-1 md:-bottom-2 left-0 right-0 h-0.5 md:h-1 bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 rounded-full"></div>
            </div>

            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-purple-100 mb-6 md:mb-8 max-w-xl mx-auto font-light px-4 leading-relaxed">
              Join us for an amazing technical fest with workshops, competitions, and innovation
            </p>
          </div>

          {/* CTA Button */}
          <button
            onClick={() => navigate('/register')}
            className="group relative inline-flex items-center gap-2 md:gap-3 px-8 md:px-12 py-4 md:py-5 bg-white text-purple-600 rounded-2xl font-bold text-lg md:text-xl hover:shadow-2xl transition transform hover:scale-105 active:scale-95 overflow-hidden shadow-xl mb-6 md:mb-8"
          >
            <span className="relative z-10 flex items-center gap-2 md:gap-3">
              <Calendar size={24} className="md:w-7 md:h-7" />
              Register Now
              <ArrowRight size={20} className="md:w-6 md:h-6 group-hover:translate-x-1 transition" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-pink-300 opacity-0 group-hover:opacity-100 transition duration-300"></div>
          </button>

          {/* Event Dates */}
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 items-center text-white/90 mb-8 md:mb-12 px-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-full px-4 md:px-6 py-2 md:py-3 border border-white/20 shadow-lg">
              <Calendar size={16} className="md:w-5 md:h-5" />
              <span className="text-sm md:text-base font-semibold">Day 1: Dec 29</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-full px-4 md:px-6 py-2 md:py-3 border border-white/20 shadow-lg">
              <Calendar size={16} className="md:w-5 md:h-5" />
              <span className="text-sm md:text-base font-semibold">Day 2: Dec 30</span>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto px-4 w-full mb-8">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl md:rounded-3xl p-5 md:p-6 text-white hover:bg-white/20 transition transform hover:scale-105 active:scale-95 border border-white/20 shadow-xl">
              <div className="bg-gradient-to-r from-blue-400 to-cyan-400 w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center mb-3 md:mb-4 shadow-lg">
                <Zap size={24} className="md:w-7 md:h-7" />
              </div>
              <h3 className="text-lg md:text-xl font-bold mb-2">Quick Register</h3>
              <p className="text-purple-100 text-xs md:text-sm leading-relaxed">
                Simple process. Single or group bookings.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl md:rounded-3xl p-5 md:p-6 text-white hover:bg-white/20 transition transform hover:scale-105 active:scale-95 border border-white/20 shadow-xl">
              <div className="bg-gradient-to-r from-green-400 to-emerald-400 w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center mb-3 md:mb-4 shadow-lg">
                <Shield size={24} className="md:w-7 md:h-7" />
              </div>
              <h3 className="text-lg md:text-xl font-bold mb-2">Secure Payment</h3>
              <p className="text-purple-100 text-xs md:text-sm leading-relaxed">
                Safe and encrypted payment gateway.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl md:rounded-3xl p-5 md:p-6 text-white hover:bg-white/20 transition transform hover:scale-105 active:scale-95 border border-white/20 shadow-xl sm:col-span-1">
              <div className="bg-gradient-to-r from-pink-400 to-rose-400 w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center mb-3 md:mb-4 shadow-lg">
                <Users size={24} className="md:w-7 md:h-7" />
              </div>
              <h3 className="text-lg md:text-xl font-bold mb-2">Group Discount</h3>
              <p className="text-purple-100 text-xs md:text-sm leading-relaxed">
                Special rates for groups of 5 people.
              </p>
            </div>
          </div>

          {/* Pricing */}
          <div className="inline-flex flex-col sm:flex-row gap-4 md:gap-6 bg-white/10 backdrop-blur-lg rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/20 shadow-xl">
            <div className="text-white text-center sm:text-left">
              <p className="text-xs md:text-sm text-purple-200 mb-1">Single Pass</p>
              <p className="text-xl md:text-2xl font-bold">₹150 - ₹200</p>
            </div>
            <div className="hidden sm:block w-px bg-white/30"></div>
            <div className="sm:hidden h-px bg-white/30"></div>
            <div className="text-white text-center sm:text-left">
              <p className="text-xs md:text-sm text-purple-200 mb-1">Group Pass (5)</p>
              <p className="text-xl md:text-2xl font-bold">₹600 - ₹800</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-white/80 py-4 md:py-6 border-t border-white/10 backdrop-blur-sm">
          <p className="text-xs md:text-sm px-4">© 2026 IIIT Kota TechFest. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;