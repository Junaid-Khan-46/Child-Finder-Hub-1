import React, { useEffect, useState } from 'react';

const FindParent = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/report');
      const data = await res.json();

      const normalized = data.map(r => ({
        ...r,
        childImage: r.childImage.replace(/\\/g, '/'),
        parentImage: r.parentImage ? r.parentImage.replace(/\\/g, '/') : null,
      }));

      setReports(normalized);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    }
  };

  const filteredReports = reports.filter(report => {
    const childName = (report.childFirstName + ' ' + report.childLastName).toLowerCase();
    const parentName = (report.parentFirstName + ' ' + report.parentLastName).toLowerCase();
    const search = searchTerm.toLowerCase();

    return (
      childName.includes(search) ||
      parentName.includes(search) ||
      (report.childCNIC && report.childCNIC.includes(search)) ||
      (report.parentCNIC && report.parentCNIC.includes(search))
    );
  });

  return (
    <div className="max-w-7xl mx-auto p-8 font-sans bg-gradient-to-b from-slate-50 to-white min-h-screen">
      <h1 className="text-5xl font-extrabold mb-12 text-center text-indigo-800 drop-shadow-md">
        Lost Children Reports
      </h1>

      {/* Search Bar */}
      <div className="max-w-lg mx-auto mb-12 relative">
        <input
          type="search"
          placeholder="Search by child/parent name or CNIC..."
          className="w-full px-5 py-4 rounded-xl border border-indigo-300 shadow-md focus:outline-none focus:ring-4 focus:ring-indigo-400 text-lg placeholder-indigo-400 transition"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          aria-label="Search reports"
        />
        <svg
          className="w-6 h-6 text-indigo-400 absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </div>

      {filteredReports.length === 0 && (
        <p className="text-center text-gray-500 mt-32 text-xl font-medium">
          No reports found matching your search.
        </p>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
        {filteredReports.map(report => (
          <div
            key={report._id}
            className="bg-white rounded-2xl shadow-lg hover:shadow-indigo-400/50 cursor-pointer overflow-hidden transform hover:scale-[1.03] transition-transform duration-300 border border-transparent hover:border-indigo-300"
            onClick={() => setSelectedReport(report)}
            tabIndex={0}
            onKeyDown={e => (e.key === 'Enter' ? setSelectedReport(report) : null)}
            role="button"
            aria-label={`View details for ${report.childFirstName} ${report.childLastName}`}
          >
            <img
              src={`http://localhost:3001/${report.childImage}`}
              alt={`${report.childFirstName} ${report.childLastName}`}
              className="w-full h-56 object-cover rounded-t-2xl"
              loading="lazy"
            />
            <div className="p-6">
              <h2 className="text-2xl font-bold text-indigo-700 truncate">
                {report.childFirstName} {report.childLastName}
              </h2>
              <p className="text-gray-700 mt-2 text-sm">
                <span className="font-semibold">Age:</span> {report.childAge || 'N/A'} |{' '}
                <span className="font-semibold">Gender:</span> {report.childGender || 'N/A'}
              </p>
              <p
                className="text-indigo-600 mt-3 font-semibold text-md truncate"
                title={report.childLocation || 'N/A'}
              >
                Lost at: {report.childLocation || 'N/A'}
              </p>
              <p className="text-gray-600 mt-4 text-sm truncate" title={report.parentPhone || 'N/A'}>
                <span className="font-semibold">Parent:</span> {report.parentFirstName} {report.parentLastName} |{' '}
                <span className="font-semibold">Phone:</span> {report.parentPhone || 'N/A'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Popup modal */}
      {selectedReport && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-6"
          onClick={() => setSelectedReport(null)}
          aria-modal="true"
          role="dialog"
          aria-labelledby="modal-title"
          aria-describedby="modal-description"
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto relative flex flex-col md:flex-row"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="absolute top-5 right-6 text-gray-600 hover:text-indigo-700 dark:hover:text-indigo-400 text-4xl font-extrabold focus:outline-none"
              onClick={() => setSelectedReport(null)}
              aria-label="Close modal"
            >
              &times;
            </button>

            <img
              src={`http://localhost:3001/${selectedReport.childImage}`}
              alt={`${selectedReport.childFirstName} ${selectedReport.childLastName}`}
              className="w-full md:w-1/2 h-96 object-cover rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none"
              loading="lazy"
            />

            <div className="p-10 flex-1 text-gray-900 dark:text-gray-100 space-y-8">
              <h2 id="modal-title" className="text-5xl font-extrabold text-indigo-700 drop-shadow-md">
                {selectedReport.childFirstName} {selectedReport.childLastName}
              </h2>

              <section aria-labelledby="child-info-heading" className="space-y-3">
                <h3
                  id="child-info-heading"
                  className="text-3xl font-semibold border-b-4 border-indigo-400 pb-2"
                >
                  Child Information
                </h3>
                <p><strong>Age:</strong> {selectedReport.childAge || 'N/A'}</p>
                <p><strong>Gender:</strong> {selectedReport.childGender || 'N/A'}</p>
                <p><strong>CNIC:</strong> {selectedReport.childCNIC || 'N/A'}</p>
                <p><strong>Loss Location:</strong> {selectedReport.childLocation || 'N/A'}</p>
                <p><strong>Lost Date:</strong> {selectedReport.childLostDate ? new Date(selectedReport.childLostDate).toLocaleDateString() : 'N/A'}</p>
                <p><strong>Address:</strong> {selectedReport.childAddress || 'N/A'}</p>
                <p><strong>Sign:</strong> {selectedReport.childSign || 'N/A'}</p>
              </section>

              <section
                aria-labelledby="parent-info-heading"
                className="flex items-center gap-8"
              >
                <img
                  src={selectedReport.parentImage ? `http://localhost:3001/${selectedReport.parentImage}` : 'https://via.placeholder.com/100?text=No+Image'}
                  alt={`${selectedReport.parentFirstName} ${selectedReport.parentLastName}`}
                  className="w-28 h-28 rounded-full object-cover border-4 border-indigo-500 shadow-lg"
                  loading="lazy"
                />
                <div>
                  <h3
                    id="parent-info-heading"
                    className="text-3xl font-semibold border-b-4 border-indigo-400 pb-2 mb-4"
                  >
                    Parent Information
                  </h3>
                  <p><strong>Name:</strong> {selectedReport.parentFirstName} {selectedReport.parentLastName}</p>
                  <p><strong>Age:</strong> {selectedReport.parentAge || 'N/A'}</p>
                  <p><strong>Phone:</strong> {selectedReport.parentPhone || 'N/A'}</p>
                  <p><strong>Email:</strong> {selectedReport.parentEmail || 'N/A'}</p>
                  <p><strong>CNIC:</strong> {selectedReport.parentCNIC || 'N/A'}</p>
                  <p><strong>Address:</strong> {selectedReport.parentAddress || 'N/A'}</p>
                </div>
              </section>

              {selectedReport.description && (
                <section aria-labelledby="description-heading" className="mt-6">
                  <h3
                    id="description-heading"
                    className="text-3xl font-semibold border-b-4 border-indigo-400 pb-2 mb-3"
                  >
                    Additional Description
                  </h3>
                  <p className="text-lg leading-relaxed">{selectedReport.description}</p>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FindParent;