import React, { useEffect, useState } from 'react';
import { FiSearch, FiX, FiMapPin, FiUser, FiPhone, FiMail, FiCreditCard } from 'react-icons/fi';

const FindChild = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const response = await fetch('http://localhost:3001/api/ParrentFind');
        if (!response.ok) {
          throw new Error('Failed to fetch reports');
        }
        const data = await response.json();
        setReports(data);
        setFilteredReports(data);
      } catch (error) {
        console.error('Error fetching reports:', error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  useEffect(() => {
    const filtered = reports.filter((report) => {
      const fullName = `${report.childFirstName} ${report.childLastName}`.toLowerCase();
      const finderName = `${report.finderFirstName} ${report.finderLastName}`.toLowerCase();
      const search = searchTerm.toLowerCase();
      return (
        fullName.includes(search) ||
        finderName.includes(search) ||
        report.finderCNIC?.toLowerCase().includes(search) ||
        report.foundLocation?.toLowerCase().includes(search)
      );
    });
    setFilteredReports(filtered);
  }, [searchTerm, reports]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-800">
              Reuniting Families
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Browse found children reports to help reunite missing children with their families.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-10 max-w-2xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by child's name, finder's name, CNIC or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-4 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-lg"
          />
        </div>

        {/* Loading and Error States */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error loading reports</h3>
                <div className="mt-2 text-sm text-red-700">{error}</div>
              </div>
            </div>
          </div>
        )}

        {/* Reports Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <div
                  key={report._id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 cursor-pointer transform hover:-translate-y-1"
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={`http://localhost:3001/${report.childImage}`}
                      alt={`${report.childFirstName} ${report.childLastName}`}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                      <h3 className="text-xl font-bold text-white">
                        {report.childFirstName} {report.childLastName}
                      </h3>
                      <p className="text-blue-200 flex items-center">
                        <FiMapPin className="mr-1" /> {report.foundLocation}
                      </p>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center text-gray-600 mb-2">
                      <FiUser className="mr-2" />
                      <span>Found by: {report.finderFirstName} {report.finderLastName}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <FiMapPin className="mr-2" />
                      <span>Last seen: {report.lastSeenLocation}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-4 text-lg font-medium text-gray-900">No reports found</h3>
                <p className="mt-2 text-gray-600">
                  {searchTerm ? 'Try a different search term' : 'There are currently no reports available'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Report Detail Modal */}
        {selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white p-6 border-b border-gray-200 flex justify-between items-center z-10">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                  {selectedReport.childFirstName} {selectedReport.childLastName}
                </h2>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column - Image and Basic Info */}
                  <div>
                    <div className="rounded-xl overflow-hidden shadow-md mb-6">
                      <img
                        src={`http://localhost:3001/${selectedReport.childImage}`}
                        alt={`${selectedReport.childFirstName} ${selectedReport.childLastName}`}
                        className="w-full h-auto object-cover"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-medium text-blue-800 mb-2">Found Location</h3>
                        <p className="flex items-center text-gray-700">
                          <FiMapPin className="mr-2 text-blue-500" />
                          {selectedReport.foundLocation}
                        </p>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-medium text-blue-800 mb-2">Last Seen Location</h3>
                        <p className="flex items-center text-gray-700">
                          <FiMapPin className="mr-2 text-blue-500" />
                          {selectedReport.lastSeenLocation}
                        </p>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h3 className="font-medium text-blue-800 mb-2">Left Location</h3>
                        <p className="flex items-center text-gray-700">
                          <FiMapPin className="mr-2 text-blue-500" />
                          {selectedReport.leftLocation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Finder Information */}
                  <div>
                    <div className="bg-indigo-50 p-6 rounded-xl">
                      <h3 className="text-xl font-bold text-indigo-800 mb-4">Finder Information</h3>
                      
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <div className="bg-indigo-100 p-2 rounded-full mr-4">
                            <FiUser className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-500">Name</h4>
                            <p className="text-gray-900">
                              {selectedReport.finderFirstName} {selectedReport.finderLastName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="bg-indigo-100 p-2 rounded-full mr-4">
                            <FiPhone className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-500">Phone</h4>
                            <p className="text-gray-900">
                              {selectedReport.finderPhone}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="bg-indigo-100 p-2 rounded-full mr-4">
                            <FiMail className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-500">Email</h4>
                            <p className="text-gray-900">
                              {selectedReport.finderEmail || 'Not provided'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="bg-indigo-100 p-2 rounded-full mr-4">
                            <FiCreditCard className="h-5 w-5 text-indigo-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-500">CNIC</h4>
                            <p className="text-gray-900">
                              {selectedReport.finderCNIC}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 bg-yellow-50 p-6 rounded-xl">
                      <h3 className="text-xl font-bold text-yellow-800 mb-4">Additional Information</h3>
                      <p className="text-gray-700">
                        If you believe this child might be related to you, please contact the finder using the provided information.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-white p-4 border-t border-gray-200 flex justify-end">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindChild;