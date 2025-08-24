import React from 'react';

const SuccessStories = () => {
  const stories = [
    {
      id: 1,
      title: "The Johnson Family Reunion",
      description: "After 3 years apart, 8-year-old Emma was reunited with her father through our image matching technology.",
      image: "/public/dragon_2.jpg"
    },
    {
      id: 2,
      title: "Finding Hope",
      description: "12-year-old Miguel found his mother after being separated during a natural disaster.",
      image: "/public/dragon_3.jpg"
    },
    {
      id: 3,
      title: "A Mother's Journey",
      description: "Sarah searched for her son for 5 years before our platform helped them reconnect.",
      image: "/public/dragon_4.jpg"
    }
  ];

  return (
    <div className="py-16 bg-white dark:bg-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
            Success Stories
          </h2>
          <p className="mt-4 max-w-2xl text-xl text-gray-500 dark:text-gray-300 mx-auto">
            Real families reunited through our platform
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {stories.map((story) => (
            <div 
              key={story.id} 
              className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden shadow-lg transform transition-all hover:scale-105"
            >
              <div className="h-48 w-full overflow-hidden">
                <img 
                  src={story.image} 
                  alt={story.title} 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">{story.title}</h3>
                <p className="mt-2 text-base text-gray-500 dark:text-gray-300">{story.description}</p>
                <div className="mt-4">
                  <a 
                    href="#" 
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 font-medium"
                  >
                    Read full story →
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SuccessStories;
