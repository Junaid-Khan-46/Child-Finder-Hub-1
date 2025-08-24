import React from 'react';

const Header = ({ title }) => {
  const adminData = JSON.parse(localStorage.getItem('adminData') || '{}');
  
  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <div className="flex items-center">
          <span className="text-sm text-gray-600 mr-2">
            {adminData.name || 'Admin User'}
          </span>
          <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white">
            {adminData.name ? adminData.name.charAt(0).toUpperCase() : 'A'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
