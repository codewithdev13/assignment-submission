import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiHome, 
  FiUser, 
  FiUsers, 
  FiFileText, 
  FiUpload,
  FiLogOut,
  FiMenu,
  FiX,
  FiBook
} from 'react-icons/fi';

const Navbar = () => {
  const { user, logout, isAdmin, isTeacher } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Navigation items based on role
  const adminNavItems = [
    { name: 'Dashboard', href: '/admin', icon: FiHome },
    { name: 'Manage Users', href: '/admin/users', icon: FiUsers },
    { name: 'View Assignments', href: '/admin/assignments', icon: FiFileText },
    { name: 'View Submissions', href: '/admin/submissions', icon: FiUpload },
  ];

  const teacherNavItems = [
    { name: 'Dashboard', href: '/teacher', icon: FiHome },
    { name: 'View Students', href: '/teacher/users', icon: FiUsers },
    { name: 'Assignments', href: '/teacher/assignments', icon: FiFileText },
    { name: 'Submissions', href: '/teacher/submissions', icon: FiUpload },
  ];

  const studentNavItems = [
    { name: 'Dashboard', href: '/dashboard', icon: FiHome },
    { name: 'Assignments', href: '/dashboard/assignments', icon: FiBook },
    { name: 'My Submissions', href: '/dashboard/submissions', icon: FiUpload },
  ];

  const navItems = isAdmin() ? adminNavItems : isTeacher() ? teacherNavItems : studentNavItems;

  const isActivePath = (path) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path === '/teacher' && location.pathname === '/teacher') return true;
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    return location.pathname.startsWith(path) && path !== '/admin' && path !== '/teacher' && path !== '/dashboard';
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 fixed w-full top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and brand */}
          <div className="flex items-center">
            <Link to={isAdmin() ? "/admin" : isTeacher() ? "/teacher" : "/dashboard"} className="flex items-center space-x-2">
              <div className="bg-primary-600 text-white p-2 rounded-lg">
                <FiBook className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                Assignment Hub
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActivePath(item.href)
                      ? 'bg-primary-100 text-primary-700 border-primary-200'
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          {/* User menu */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="bg-primary-100 text-primary-700 p-2 rounded-full">
                <FiUser className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user?.name}</p>
                <p className="text-gray-500 capitalize">{user?.role}</p>
              </div>
            </div>
            
            <div className="border-l border-gray-200 pl-4">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <FiLogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-gray-700 hover:text-primary-600 hover:bg-gray-100"
            >
              {isMobileMenuOpen ? (
                <FiX className="h-6 w-6" />
              ) : (
                <FiMenu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-md text-base font-medium ${
                    isActivePath(item.href)
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-700 hover:text-primary-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
          
          <div className="pt-4 pb-3 border-t border-gray-200">
            <div className="px-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="bg-primary-100 text-primary-700 p-2 rounded-full">
                  <FiUser className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{user?.name}</p>
                  <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
                </div>
              </div>
              
              <button
                onClick={() => {
                  handleLogout();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center space-x-3 w-full px-3 py-2 text-base text-gray-700 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <FiLogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
