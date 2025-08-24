// src/components/ThreeDBanner.jsx
import React, { useState, useEffect } from 'react';
import styles from './Home.module.css';

const images = [
  'dragon_2.jpg',
  'dragon_3.jpg',
  'dragon_4.jpg',
  'dragon_5.jpg',
  'dragon_6.jpg',
  'dragon_7.jpg',
  'dragon_8.jpg',
  'dragon_9.jpg',
  'dragon_10.jpg',
];

const quantity = images.length;

const TypewriterText = ({ text = "Your reports and shares make homecomings possible." }) => {
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Typing effect
  useEffect(() => {
    if (currentIndex < text.length) {
      const typingTimeout = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 50);

      return () => clearTimeout(typingTimeout);
    }
  }, [currentIndex, text]);

  // Cursor blink effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorInterval);
  }, []);

  return (
    <p className="mt-4 max-w-2xl text-xl text-indigo-600 mx-auto font-mono tracking-wide">
      {displayText}
      <span className={`inline-block w-2 h-6 bg-indigo-800 ml-1 transition-opacity duration-300 ${showCursor ? 'opacity-100' : 'opacity-0'}`}></span>
    </p>
  );
};

const ThreeDBanner = () => {
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  let translateZ, imageSize;

  if (windowWidth < 480) {
    translateZ = 250;
    imageSize = 150;
  } else if (windowWidth < 768) {
    translateZ = 350;
    imageSize = 220;
  } else if (windowWidth < 1024) {
    translateZ = 450;
    imageSize = 280;
  } else {
    translateZ = 550;
    imageSize = 350;
  }

  return (
    <div className="relative">
      {/* Text Content */}
      <div className="relative py-12 bg-gradient-to-b  overflow-hidden">
        <div className="text-center px-4 mb-16 z-10 relative">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-black mb-6 font-serif tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-800">
              Every Face Tells a Story
            </span>
          </h2>
          <TypewriterText />
          
        </div>
      </div>

      {/* 3D Image Carousel */}
      <div className="w-full overflow-hidden">
        
        <div className={styles.banner}>
            <div className="absolute inset-0 flex items-center justify-center z-0">
            <img 
              src="/earth.png" 
              alt="Earth Network" 
              className="w-64 h-64 opacity-70 animate-spin-slow"
              style={{ animationDuration: '30s' }}
            />
          </div>
          <div className={styles.slider} style={{ '--quantity': quantity }}>
                  
            {images.map((img, idx) => {
              const rotateY = (idx * 360) / quantity;
              const transform = `rotateY(${rotateY}deg) translateZ(${translateZ}px)`;

              return (
                <div key={idx} className={styles.item} style={{ transform }}>
                    
                  <img
                    src={`/${img}`}
                    alt={`dragon ${idx + 2}`}
                    className="transition-all duration-300 hover:scale-110"
                    style={{
                      width: `${imageSize}px`,
                      height: 'auto',
                      borderRadius: '15px',
                      boxShadow: '0 8px 15px rgba(0,0,0,0.3)',
                      border: '2px solid rgba(255,255,255,0.1)'
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreeDBanner;