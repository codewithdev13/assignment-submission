import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiUsers, FiUpload, FiStar, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import PageLayout from '../components/layout/PageLayout';


const LandingPage = () => {
  return (
    <PageLayout>


      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <div className="animate-fade-in-up">
              <h1 className="text-6xl md:text-7xl font-extrabold text-gray-900 mb-8 leading-tight">
                Streamline Your
                <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent block mt-2"> Assignment Workflow </span>
              </h1>
            </div>
            <div className="animate-fade-in-up delay-200">
              <p className="text-2xl text-gray-600 mb-6 max-w-4xl mx-auto font-light">
                "Education is the most powerful weapon which you can use to change the world."
              </p>
              <p className="text-lg text-indigo-600 font-medium mb-12">- Nelson Mandela</p>
            </div>
            <div className="animate-fade-in-up delay-400">
              <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                Effortlessly manage assignments, submissions, and grading in one powerful platform designed for modern education.
              </p>
            </div>
            <div className="animate-fade-in-up delay-600 flex flex-col sm:flex-row gap-6 justify-center">
              <Link to="/register" className="group bg-gradient-to-r from-indigo-600 to-cyan-600 text-white px-10 py-5 rounded-2xl text-xl font-bold hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center justify-center transform">
                Get Started Free
                <FiArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="#about" className="border-3 border-indigo-200 text-indigo-700 px-10 py-5 rounded-2xl text-xl font-bold hover:border-indigo-600 hover:bg-indigo-50 transition-all duration-300 hover:scale-105 transform">
                Learn More
              </Link>
            </div>
          </div>
        </div>
        
        {/* Enhanced Floating Elements */}
        <div className="absolute top-20 left-10 w-24 h-24 bg-gradient-to-r from-indigo-200 to-cyan-200 rounded-full opacity-30 animate-float"></div>
        <div className="absolute top-40 right-20 w-20 h-20 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full opacity-25 animate-float-delayed"></div>
        <div className="absolute bottom-20 left-20 w-16 h-16 bg-gradient-to-r from-cyan-200 to-blue-200 rounded-full opacity-20 animate-float-slow"></div>
        <div className="absolute top-1/2 right-10 w-12 h-12 bg-gradient-to-r from-yellow-200 to-orange-200 rounded-full opacity-15 animate-bounce-slow"></div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">Why Choose Assignment Hub?</h2>
            <p className="text-2xl text-gray-600 font-light">"The beautiful thing about learning is that no one can take it away from you."</p>
            <p className="text-lg text-indigo-600 font-medium mt-2">- B.B. King</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="group text-center p-10 rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-cyan-50 hover:shadow-2xl hover:scale-105 transition-all duration-500 border border-indigo-100">
              <div className="bg-gradient-to-r from-indigo-600 to-cyan-600 text-white p-6 rounded-2xl w-20 h-20 mx-auto mb-8 flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                <FiUpload className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Easy Submissions</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Submit assignments with drag-and-drop simplicity. Support for multiple file formats and real-time progress tracking.</p>
            </div>
            
            <div className="group text-center p-10 rounded-3xl bg-gradient-to-br from-purple-50 via-white to-pink-50 hover:shadow-2xl hover:scale-105 transition-all duration-500 border border-purple-100">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-2xl w-20 h-20 mx-auto mb-8 flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                <FiUsers className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Collaborative Learning</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Connect students and teachers in a seamless environment that promotes engagement and academic excellence.</p>
            </div>
            
            <div className="group text-center p-10 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 hover:shadow-2xl hover:scale-105 transition-all duration-500 border border-emerald-100">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 rounded-2xl w-20 h-20 mx-auto mb-8 flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                <FiStar className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Smart Grading</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Efficient grading system with detailed feedback, rubrics, and analytics to track student progress.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quote Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <blockquote className="text-3xl md:text-4xl font-light italic mb-8">
            "Tell me and I forget, teach me and I may remember, involve me and I learn."
          </blockquote>
          <p className="text-xl opacity-90">- Benjamin Franklin</p>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">About Assignment Hub</h2>
              <p className="text-lg text-gray-600 mb-6">
                Assignment Hub is a comprehensive assignment management platform designed to bridge the gap between educators and students. 
                Our mission is to simplify the academic workflow while enhancing the learning experience.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <FiCheckCircle className="h-6 w-6 text-green-600 mr-3" />
                  <span className="text-gray-700">Secure file handling and storage</span>
                </div>
                <div className="flex items-center">
                  <FiCheckCircle className="h-6 w-6 text-green-600 mr-3" />
                  <span className="text-gray-700">Real-time notifications and updates</span>
                </div>
                <div className="flex items-center">
                  <FiCheckCircle className="h-6 w-6 text-green-600 mr-3" />
                  <span className="text-gray-700">Comprehensive analytics and reporting</span>
                </div>
                <div className="flex items-center">
                  <FiCheckCircle className="h-6 w-6 text-green-600 mr-3" />
                  <span className="text-gray-700">Mobile-responsive design</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Join Thousands of Educators</h3>
                <p className="text-blue-100 mb-6">
                  "Assignment Hub has transformed how we handle assignments. The intuitive interface and powerful features 
                  have made our academic processes more efficient than ever."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mr-4">
                    <FiUsers className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Dr. Sarah Johnson</p>
                    <p className="text-blue-200 text-sm">Computer Science Department</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">Ready to Transform Your Classroom?</h2>
          <p className="text-xl text-gray-600 mb-8">
            "Education is not preparation for life; education is life itself." - John Dewey
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:shadow-xl transition-all duration-300">
              Start Your Journey
            </Link>
            <Link to="/login" className="border-2 border-blue-600 text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-lg">
                  <FiBook className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold">Assignment Hub</span>
              </div>
              <p className="text-gray-400 mb-4">
                Empowering education through innovative technology. Making learning accessible, engaging, and efficient for everyone.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/register" className="hover:text-white transition-colors">Sign Up</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors text-left">Help Center</button></li>
                <li><button className="hover:text-white transition-colors text-left">Contact Us</button></li>
                <li><button className="hover:text-white transition-colors text-left">Privacy Policy</button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Assignment Hub. All rights reserved. Built with ❤️ for education.</p>
          </div>
        </div>
      </footer>
    </PageLayout>
  );
};

export default LandingPage;