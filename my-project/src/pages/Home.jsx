import React from 'react';
import HeroSection from '../components/home/HeroSection';
import HowItWorks from '../components/home/HowItWorks';
import SuccessStories from '../components/home/SuccessStories';
import ThreeDBanner from '../components/ThreeDBanner';
const Home = () => {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <ThreeDBanner />
      <HowItWorks />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Report a Missing Child</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                If you have information about a missing child, please submit a detailed report. Your information could help reunite a family.
              </p>
              <a 
                href="/report/child" 
                className="inline-block px-6 py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors"
              >
                Submit Report
              </a>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Find Your Child</h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                If you're looking for your child, you can search our database or use our advanced image matching technology.
              </p>
              <a 
                href="/find/parent" 
                className="inline-block px-6 py-3 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors"
              >
                Start Search
              </a>
            </div>
          </div>
        </div>
      </div>
      <SuccessStories />
      
      <div className="bg-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">Support Our Mission</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Your donation helps us reunite more families and bring missing children home.
          </p>
          <a 
            href="/donate" 
            className="inline-block px-8 py-4 bg-white text-indigo-700 font-bold rounded-md hover:bg-gray-100 transition-colors text-lg"
          >
            Donate Now
          </a>
        </div>
      </div>
    </div>
  );
};

export default Home;
