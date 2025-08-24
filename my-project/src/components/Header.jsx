import React from "react";
import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo1.gif'; // Adjust path as needed

function Header({ darkMode, setDarkMode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [addReportOpen, setAddReportOpen] = useState(false);
  const [findHereOpen, setFindHereOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const addReportRef = useRef();
  const findHereRef = useRef();
  const menuRef = useRef();

  // Close dropdowns and menu if clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!addReportRef.current?.contains(e.target)) setAddReportOpen(false);
      if (!findHereRef.current?.contains(e.target)) setFindHereOpen(false);
      if (!menuRef.current?.contains(e.target)) setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll listener for header animation
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => setDarkMode(!darkMode);

  const linkClass = (path) =>
    `px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
      location.pathname === path
        ? 'bg-blue-600 text-white'
        : 'hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-gray-700'
    }`;

  return (
    <nav
      className={`sticky top-0 z-50 backdrop-blur-md transition-all duration-500
        ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}
        ${scrolled ? 'bg-opacity-95 shadow-xl scale-105 border-b border-blue-600' : 'bg-opacity-80 shadow-md scale-100 border-b border-transparent'}
      `}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between flex-wrap">
        {/* Logo and Title */}
        <Link to="/" className="flex items-center space-x-3">
          <img
            src={logo}
            alt="Child Finder"
            className="h-14 sm:h-16 w-auto object-contain transition-transform duration-500 hover:scale-105"
          />
          <span className="text-xl sm:text-2xl font-bold tracking-wide">
            Child Finder
          </span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          className="lg:hidden text-2xl ml-auto transition-transform duration-300 active:scale-90"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        {/* Nav Links and Dropdowns */}
        <div
          ref={menuRef}
          className={`transition-all duration-500 transform origin-top w-full lg:w-auto flex-col lg:flex-row lg:flex items-start lg:items-center gap-4 mt-4 lg:mt-0 ${
            isMenuOpen
              ? 'flex scale-y-100 opacity-100'
              : 'hidden scale-y-0 opacity-0 lg:flex lg:scale-y-100 lg:opacity-100'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-4 w-full">
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/about" className={linkClass('/about')}>About</Link>
            <Link to="/donate" className={linkClass('/donate')}>Donation</Link>
            <Link to="/image-match" className={linkClass('/image-match')}>Image Match</Link>

            {/* Add Report Dropdown */}
            <div className="relative" ref={addReportRef}>
              <button
                onClick={() => {
                  setAddReportOpen((prev) => !prev);
                  setFindHereOpen(false);
                }}
                className="px-4 py-2 rounded-md text-sm font-medium hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-gray-700 transition-all duration-300"
                aria-haspopup="true"
                aria-expanded={addReportOpen}
              >
                Add Report ▾
              </button>
              {addReportOpen && (
                <div className="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded shadow-lg z-50 animate-fadeIn">
                  <Link to="/report/child" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Child Report</Link>
                  <Link to="/report/parent" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Parent Report</Link>
                </div>
              )}
            </div>

            {/* Find Here Dropdown */}
            <div className="relative" ref={findHereRef}>
              <button
                onClick={() => {
                  setFindHereOpen((prev) => !prev);
                  setAddReportOpen(false);
                }}
                className="px-4 py-2 rounded-md text-sm font-medium hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-gray-700 transition-all duration-300"
                aria-haspopup="true"
                aria-expanded={findHereOpen}
              >
                Find Here ▾
              </button>
              {findHereOpen && (
                <div className="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded shadow-lg z-50 animate-fadeIn">
                  <Link to="/find/child" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Find Child</Link>
                  <Link to="/find/parent" className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700">Find Parent</Link>
                </div>
              )}
            </div>
          </div>

          <Link to="/login" className={linkClass('/login')}>Login</Link>
        </div>
      </div>
    </nav>
  );
}

export default Header;
