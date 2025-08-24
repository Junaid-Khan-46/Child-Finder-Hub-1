import React, { useState, useEffect } from 'react';
import styles from './Home.module.css';
import MiniHome from './MiniHome';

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

const Home = () => {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Adjust translateZ and imageSize based on window width
  let translateZ;
  let imageSize;

  if (windowWidth < 480) {
    // Small mobile
    translateZ = 250;
    imageSize = 150;
  } else if (windowWidth < 768) {
    // Tablets and larger phones
    translateZ = 350;
    imageSize = 220;
  } else if (windowWidth < 1024) {
    // Small laptops, desktops
    translateZ = 450;
    imageSize = 280;
  } else {
    // Large desktops
    translateZ = 550;
    imageSize = 350;
  }

  return (
    <div className="w-full overflow-hidden">
      {/* MiniHome Hero Section */}
      {/* You can add MiniHome here if needed */}

      {/* 3D Animator Section */}
      <div
        className={styles.banner}
        style={{
          backgroundImage:
            'repeating-linear-gradient(to right, transparent 0 100px, #25283b22 100px 101px), repeating-linear-gradient(to bottom, transparent 0 100px, #25283b22 100px 101px)',
          paddingTop: '5rem',
          paddingBottom: '5rem',
        }}
      >
        <div className={styles.slider} style={{ '--quantity': quantity }}>
          {images.map((img, idx) => {
            const rotateY = (idx * 360) / quantity;
            const transform = `rotateY(${rotateY}deg) translateZ(${translateZ}px)`;

            return (
              <div key={idx} className={styles.item} style={{ transform }}>
                <img
                  src={`/${img}`}
                  alt={`dragon ${idx + 2}`}
                  style={{ width: `${imageSize}px`, height: 'auto', borderRadius: '15px', boxShadow: '0 8px 15px rgba(0,0,0,0.3)' }}
                />
              </div>
            );
          })}
        </div>

        <div className={styles.content}>
          <div className={styles.author}>
            {/* Add author text if needed */}
          </div>
          <div
            className={styles.model}
            style={{ backgroundImage: "url('/model.png')" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default Home;
