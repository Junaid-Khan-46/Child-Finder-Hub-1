import React from 'react';

const HeroSection = () => {
  return (
    <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 py-16 sm:py-24 lg:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl">
              <span className="block">Help Us Reunite</span>
              <span className="block">Families</span>
            </h1>
            <p className="mt-6 text-xl text-indigo-100 max-w-prose mx-auto">
              Every child deserves to be with their family. Join our mission to find missing children and reunite them with their loved ones.
            </p>
            <div className="mt-10 flex justify-center gap-4">
              <a
                href="/report/child"
                className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-white hover:bg-indigo-50 md:py-4 md:text-lg md:px-10 shadow-lg transition-all duration-300"
              >
                Report a Child
              </a>
              <a
                href="/report/parent"
                className="px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-900 bg-opacity-60 hover:bg-opacity-70 md:py-4 md:text-lg md:px-10 shadow-lg transition-all duration-300"
              >
                Report a Parent
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-pattern opacity-10"></div>
    </div>
  );
};

export default HeroSection;
