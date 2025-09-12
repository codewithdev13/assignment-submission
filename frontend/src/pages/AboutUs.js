import React from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiGithub, FiLinkedin, FiMail, FiCode, FiHeart } from 'react-icons/fi';

const AboutUs = () => {
  const developers = [
    {
      name: 'OM PATEL',
      role: 'Full Stack Developer',
      description: 'Passionate about creating seamless user experiences and robust backend systems.',
      skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'],
      github: '#',
      linkedin: '#',
      email: 'om.patel@example.com'
    },
    {
      name: 'HET SONI',
      role: 'Frontend Developer',
      description: 'Specializes in modern UI/UX design and responsive web development.',
      skills: ['React', 'CSS', 'Tailwind', 'JavaScript'],
      github: '#',
      linkedin: '#',
      email: 'het.soni@example.com'
    },
    {
      name: 'SHARNAM SHAH',
      role: 'Backend Developer',
      description: 'Expert in server-side development and database management.',
      skills: ['Node.js', 'Express', 'MongoDB', 'API Design'],
      github: '#',
      linkedin: '#',
      email: 'sharnam.shah@example.com'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-lg">
                <FiBook className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Assignment Hub
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                Home
              </Link>
              <Link to="/about" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">
                About Us
              </Link>
              <Link to="/login" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300">
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            About <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Us</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            "The best way to predict the future is to create it." - Peter Drucker
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            We are a passionate team of developers dedicated to revolutionizing education through innovative technology solutions.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 mb-6">
                Assignment Hub was born from our shared vision to simplify the educational process and enhance learning experiences. 
                We believe that technology should empower educators and students, not complicate their lives.
              </p>
              <div className="flex items-center space-x-4">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-full">
                  <FiCode className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Built with Modern Technology</h3>
                  <p className="text-gray-600">React, Node.js, MongoDB, and cutting-edge web technologies</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Our Values</h3>
                <ul className="space-y-3">
                  <li className="flex items-center">
                    <FiHeart className="h-5 w-5 mr-3" />
                    Innovation in Education
                  </li>
                  <li className="flex items-center">
                    <FiHeart className="h-5 w-5 mr-3" />
                    User-Centric Design
                  </li>
                  <li className="flex items-center">
                    <FiHeart className="h-5 w-5 mr-3" />
                    Continuous Learning
                  </li>
                  <li className="flex items-center">
                    <FiHeart className="h-5 w-5 mr-3" />
                    Quality & Excellence
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-gray-600">
              "Alone we can do so little; together we can do so much." - Helen Keller
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {developers.map((dev, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                {/* Avatar */}
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 h-32 flex items-center justify-center">
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">
                      {dev.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{dev.name}</h3>
                  <p className="text-blue-600 font-semibold mb-3">{dev.role}</p>
                  <p className="text-gray-600 mb-4">{dev.description}</p>
                  
                  {/* Skills */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {dev.skills.map((skill, skillIndex) => (
                        <span key={skillIndex} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* Social Links */}
                  <div className="flex space-x-3">
                    <a href={dev.github} className="text-gray-400 hover:text-gray-600 transition-colors">
                      <FiGithub className="h-5 w-5" />
                    </a>
                    <a href={dev.linkedin} className="text-gray-400 hover:text-blue-600 transition-colors">
                      <FiLinkedin className="h-5 w-5" />
                    </a>
                    <a href={`mailto:${dev.email}`} className="text-gray-400 hover:text-red-600 transition-colors">
                      <FiMail className="h-5 w-5" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of educators and students who trust Assignment Hub for their academic needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:shadow-xl transition-all duration-300">
              Get Started Free
            </Link>
            <Link to="/" className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 rounded-lg">
                <FiBook className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold">Assignment Hub</span>
            </div>
            <div className="flex space-x-6 text-sm">
              <Link to="/" className="hover:text-blue-400 transition-colors">Home</Link>
              <Link to="/about" className="hover:text-blue-400 transition-colors">About</Link>
              <button className="hover:text-blue-400 transition-colors">Contact</button>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-6 pt-6 text-center text-gray-400 text-sm">
            <p>&copy; 2024 Assignment Hub. Built with ❤️ by OM PATEL, HET SONI & SHARNAM SHAH.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AboutUs;