import React from 'react';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, FaPhoneAlt, FaEnvelope, FaPaperPlane } from 'react-icons/fa';

const Footer = ({ darkMode }) => {
  return (
    <>
      <footer className={`w-full px-6 py-10 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-800'} transition-colors duration-500`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-10">
          
          {/* Brand Section */}
          <div className="flex-1">
            <h3 className="text-2xl font-bold mb-4">
              <span className="text-blue-600">CHILD </span>FINDER
            </h3>
            <p className="text-sm leading-relaxed">
              A modern way to learn, build, and grow in your tech journey. Connect with us on social media and stay updated.
            </p>
            <div className="flex gap-4 mt-4">
              <FaFacebookF className="text-xl cursor-pointer hover:text-blue-500 transition" />
              <FaTwitter className="text-xl cursor-pointer hover:text-blue-400 transition" />
              <FaInstagram className="text-xl cursor-pointer hover:text-pink-500 transition" />
              <FaLinkedinIn className="text-xl cursor-pointer hover:text-blue-700 transition" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex-1">
            <h4 className="text-xl font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-blue-600 transition">Services</a></li>
              <li><a href="/" className="hover:text-blue-600 transition">Home</a></li>
              <li><a href="/" className="hover:text-blue-600 transition">Contact Us</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="flex-1">
            <h4 className="text-xl font-semibold mb-4">Contact Info</h4>
            <div className="text-sm space-y-3">
              <p className="flex items-center gap-2"><FaPhoneAlt /> +123 456 78910</p>
              <p className="flex items-center gap-2"><FaEnvelope /> childfinder@gmail.com</p>
              <p className="flex items-center gap-2"><FaPaperPlane /> Mianwali, Pakistan</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Bottom Bar */}
      <div className={`text-center py-4 ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'} text-sm`}>
        Design by <span className="font-semibold text-blue-600">jdprogrammer</span> © {new Date().getFullYear()}
      </div>
    </>
  );
};

export default Footer;
