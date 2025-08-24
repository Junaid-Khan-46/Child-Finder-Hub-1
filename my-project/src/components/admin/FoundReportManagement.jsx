import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Bar, Pie } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import Sidebar from './Sidebar';
import Header from './Header';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const FoundReportManagement = () => {
  const [foundReports, setFoundReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [reportsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFoundReports = async () => {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        navigate('/admin/login');
        return;
      }
      
      try {
        setLoading(true);
        const [foundRes, parrentFindRes] = await Promise.all([
          axios.get('http://localhost:3001/api/admin/found', {
            headers: { 'x-auth-token': token }
          }),
          axios.get('http://localhost:3001/api/parrentfind', {
            headers: { 'x-auth-token': token }
          })
        ]);

        const normalizedFoundReports = foundRes.data.map(report => ({
          _id: report._id,
          finderName: report.finderName || 'Unknown',
          foundLocation: report.foundLocation || 'N/A',
          contactInfo: report.contactInfo || `${report.finderPhone || ''} ${report.finderEmail || ''}`.trim() || 'N/A',
          createdAt: report.createdAt,
          status: report.status || 'pending',
          source: 'found'
        }));

        const normalizedParrentFindReports = parrentFindRes.data.map(report => ({
          _id: report._id,
          finderName: `${report.finderFirstName || ''} ${report.finderLastName || ''}`.trim() || 'Unknown',
          foundLocation: report.foundLocation || 'N/A',
          contactInfo: `${report.finderPhone || ''} ${report.finderEmail || ''}`.trim() || 'N/A',
          createdAt: report.createdAt,
          status: report.status || 'pending',
          source: 'parrentfind'
        }));

        setFoundReports([...normalizedFoundReports, ...normalizedParrentFindReports]);
        setLoading(false);
      } catch (err) {
        console.error('Reports fetch error:', err);
        setError('Failed to load reports. Please try again later.');
        setLoading(false);
        
        if (err.response?.status === 401) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminData');
          navigate('/admin/login');
        }
      }
    };
    
    fetchFoundReports();
  }, [navigate]);

  // Filter reports
  const filteredReports = foundReports.filter(report => {
    const matchesSearch = 
      report.finderName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      report.foundLocation.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const indexOfLastReport = currentPage * reportsPerPage;
  const indexOfFirstReport = indexOfLastReport - reportsPerPage;
  const currentReports = filteredReports.slice(indexOfFirstReport, indexOfLastReport);
  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);

  // Chart data for status distribution (Bar)
  const statusCounts = foundReports.reduce((acc, report) => {
    const status = report.status || 'pending';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  const statusChartData = {
    labels: ['Pending', 'Matched', 'Unmatched'],
    datasets: [
      {
        label: 'Report Status',
        data: [statusCounts.pending || 0, statusCounts.matched || 0, statusCounts.unmatched || 0],
        backgroundColor: ['#3B82F6', '#22C55E', '#EF4444'],
        borderColor: ['#1E40AF', '#15803D', '#B91C1C'],
        borderWidth: 1
      }
    ]
  };

  const statusChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Report Status Distribution' }
    },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Number of Reports' } }
    }
  };

  // Chart data for source distribution (Pie)
  const sourceCounts = foundReports.reduce((acc, report) => {
    acc[report.source] = (acc[report.source] || 0) + 1;
    return acc;
  }, {});

  const sourceChartData = {
    labels: ['Found Reports', 'Parent Find Reports'],
    datasets: [
      {
        label: 'Report Source',
        data: [sourceCounts.found || 0, sourceCounts.parrentfind || 0],
        backgroundColor: ['#8B5CF6', '#EC4899'],
        borderColor: ['#6D28D9', '#BE185D'],
        borderWidth: 1
      }
    ]
  };

  const sourceChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Report Source Distribution' }
    }
  };

  // Handle pagination
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle status update
  const updateReportStatus = async (reportId, newStatus, source) => {
    const token = localStorage.getItem('adminToken');
    
    try {
      const endpoint = source === 'parrentfind' 
        ? `http://localhost:3001/api/parrentfind/${reportId}`
        : `http://localhost:3001/api/admin/found/${reportId}`;
        
      await axios.put(endpoint, { status: newStatus }, {
        headers: { 'x-auth-token': token }
      });
      
      setFoundReports(foundReports.map(report => 
        report._id === reportId ? { ...report, status: newStatus } : report
      ));
    } catch (err) {
      console.error('Status update error:', err);
      setError('Failed to update report status.');
    }
  };

  // Handle view report
  const viewReport = (reportId, source) => {
    navigate(`/admin/found/${reportId}?source=${source}`);
  };

  // Handle delete report
  const confirmDeleteReport = (reportId, source) => {
    setReportToDelete({ reportId, source });
    setShowDeleteModal(true);
  };

  const deleteReport = async () => {
    const { reportId, source } = reportToDelete;
    const token = localStorage.getItem('adminToken');
    
    try {
      const endpoint = source === 'parrentfind'
        ? `http://localhost:3001/api/parrentfind/${reportId}`
        : `http://localhost:3001/api/admin/found/${reportId}`;
        
      await axios.delete(endpoint, {
        headers: { 'x-auth-token': token }
      });
      
      setFoundReports(foundReports.filter(report => report._id !== reportId));
      setShowDeleteModal(false);
      setReportToDelete(null);
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete report.');
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1">
          <Header title="Found Reports Management" />
          <div className="p-6">
            <div className="animate-pulse flex space-x-4">
              <div className="flex-1 space-y-6 py-1">
                <div className="h-2 bg-gray-200 rounded"></div>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-2 bg-gray-200 rounded col-span-2"></div>
                    <div className="h-2 bg-gray-200 rounded col-span-1"></div>
                  </div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Found Reports Management" />
        
        {/* Error Modal */}
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-center">
            <svg className="h-5 w-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-500 hover:text-red-700">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        )}

        <div className="p-6">
          {/* Statistics and Charts */}
          <div className="bg-white rounded-xl shadow-lg mb-6 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Report Statistics</h2>
            <p className="text-sm text-gray-600 mb-6">Total Reports: <span className="font-medium">{foundReports.length}</span></p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64">
                <Bar data={statusChartData} options={statusChartOptions} />
              </div>
              <div className="h-64">
                <Pie data={sourceChartData} options={sourceChartOptions} />
              </div>
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <h2 className="text-xl font-semibold text-gray-800">All Found Reports</h2>
              <div className="flex flex-col md:flex-row gap-4">
                <select
                  className="border border-gray-300 rounded-lg py-2 px-4 text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="matched">Matched</option>
                  <option value="unmatched">Unmatched</option>
                </select>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by name or location..."
                    className="border border-gray-300 rounded-lg py-2 pl-4 pr-10 text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Finder Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentReports.length > 0 ? (
                    currentReports.map((report) => (
                      <tr key={report._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.finderName}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.foundLocation}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.contactInfo}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            report.status === 'matched' ? 'bg-green-100 text-green-800' : 
                            report.status === 'unmatched' ? 'bg-red-100 text-red-800' : 
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {report.source === 'found' ? 'Found' : 'Parent Find'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <select
                            className="border border-gray-300 rounded-md py-1 px-2 text-sm text-gray-700 focus:ring-2 focus:ring-indigo-500"
                            value={report.status}
                            onChange={(e) => updateReportStatus(report._id, e.target.value, report.source)}
                          >
                            <option value="pending">Pending</option>
                            <option value="matched">Matched</option>
                            <option value="unmatched">Unmatched</option>
                          </select>
                          <button
                            onClick={() => viewReport(report._id, report.source)}
                            className="text-indigo-600 hover:text-indigo-800 font-medium"
                          >
                            View
                          </button>
                          <button
                            onClick={() => confirmDeleteReport(report._id, report.source)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                        No reports found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{indexOfFirstReport + 1}</span> to{' '}
                  <span className="font-medium">
                    {indexOfLastReport > filteredReports.length ? filteredReports.length : indexOfLastReport}
                  </span>{' '}
                  of <span className="font-medium">{filteredReports.length}</span> reports
                </p>
                <nav className="flex items-center space-x-2">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    Previous
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => paginate(i + 1)}
                      className={`px-3 py-1 rounded-md text-sm font-medium ${
                        currentPage === i + 1
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Confirm Deletion</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete this report? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={deleteReport}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FoundReportManagement;