// AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import Header from './Header';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    userCount: 0,
    reportCount: 0,
    foundCount: 0,
    donationCount: 0,
    donationTotal: 0
  });
  const [recentReports, setRecentReports] = useState([]);
  const [recentFound, setRecentFound] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Fetch dashboard data
  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        return navigate('/admin/login');
      }
      try {
        const { data } = await axios.get('http://localhost:3001/api/admin/dashboard', {
          headers: { 'x-auth-token': token }
        });
        setStats(data.stats);
        setRecentReports(data.recentReports);
        setRecentFound(data.recentFound);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard data');
        if (err.response?.status === 401) {
          localStorage.removeItem('adminToken');
          navigate('/admin/login');
        }
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [navigate]);

  // Delete lost report
  const handleDeleteReport = async (reportId) => {
    const token = localStorage.getItem('adminToken');
    try {
      await axios.delete(`http://localhost:3001/api/admin/reports/${reportId}`, {
        headers: { 'x-auth-token': token }
      });
      setRecentReports(prev => prev.filter(r => r._id !== reportId));
    } catch (err) {
      console.error(err);
      setError('Failed to delete report');
    }
  };

  // Edit lost report
  const handleEditReport = (reportId) => {
    navigate(`/admin/reports/edit/${reportId}`);
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1">
          <Header title="Dashboard" />
          <div className="p-4 text-center">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  // Chart datasets
  const barData = {
    labels: ['Lost Reports', 'Found Reports'],
    datasets: [
      {
        label: 'Count',
        data: [stats.reportCount, stats.foundCount],
        backgroundColor: ['#F59E0B', '#10B981']
      }
    ]
  };
  const pieData = {
    labels: ['Total Donations', 'Remaining'],
    datasets: [
      {
        data: [stats.donationTotal, 10000 - stats.donationTotal], // adjust base
        backgroundColor: ['#3B82F6', '#E5E7EB']
      }
    ]
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Admin Dashboard" />

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded m-4">
            {error}
          </div>
        )}

        <div className="p-4 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card title="Total Users" value={stats.userCount} />
            <Card title="Lost Reports" value={stats.reportCount} />
            <Card title="Found Reports" value={stats.foundCount} />
            <Card
              title="Donations"
              value={`$${stats.donationTotal.toFixed(2)}`}
              subtitle={`${stats.donationCount} donations`}
            />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="text-lg font-medium mb-2">Reports Comparison</h3>
              <Bar data={barData} options={{ responsive: true }} />
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h3 className="text-lg font-medium mb-2">Donation Distribution</h3>
              <Pie data={pieData} options={{ responsive: true }} />
            </div>
          </div>

          {/* Recent Lost Reports */}
          <SectionTable
            title="Recent Lost Reports"
            items={recentReports}
            onEdit={handleEditReport}
            onDelete={handleDeleteReport}
          />

          {/* Recent Found Reports */}
          <SectionTable title="Recent Found Reports" items={recentFound} isFound />

        </div>
      </div>
    </div>
  );
};

// Reusable Card
const Card = ({ title, value, subtitle }) => (
  <div className="bg-white rounded-lg shadow p-4">
    <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
    <p className="text-2xl font-bold text-gray-800">{value}</p>
    {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
  </div>
);

// Reusable Section Table
const SectionTable = ({ title, items, onEdit, onDelete, isFound = false }) => (
  <div className="bg-white rounded-lg shadow">
    <div className="border-b px-4 py-3">
      <h2 className="text-lg font-medium text-gray-700">{title}</h2>
    </div>
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <TableHeaders isFound={isFound} />
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {items.length ? (
            items.map(item => (
              <tr key={item._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {isFound
                    ? `${item.finderFirstName} ${item.finderLastName}`
                    : `${item.childFirstName} ${item.childLastName}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {isFound ? item.foundLocation : item.childLocation}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(isFound ? item.date : item.childLostDate).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      isFound
                        ? item.status === 'matched'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                        : item.status === 'resolved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {item.status || (isFound ? 'pending' : 'active')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {!isFound && (
                    <>
                      <button
                        onClick={() => onEdit(item._id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(item._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={isFound ? 4 : 5} className="px-6 py-4 text-center text-sm text-gray-500">
                No entries
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

// Header row for tables
const TableHeaders = ({ isFound }) => (
  <tr>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      {isFound ? 'Finder' : 'Name'}
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      Location
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      Date
    </th>
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
      Status
    </th>
    {!isFound && (
      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
        Actions
      </th>
    )}
  </tr>
);

export default AdminDashboard;
