import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const ImageMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMatches = async () => {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        navigate('/admin/login');
        return;
      }
      
      try {
        const res = await axios.get('http://localhost:3001/api/admin/matches', {
          headers: {
            'x-auth-token': token
          }
        });
        
        setMatches(res.data.matches || []);
        setLoading(false);
      } catch (err) {
        console.error('Matches fetch error:', err);
        setError('Failed to load image matches');
        setLoading(false);
        
        if (err.response?.status === 401) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminData');
          navigate('/admin/login');
        }
      }
    };
    
    fetchMatches();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1">
          <Header title="Image Matches" />
          <div className="p-4">Loading image matches...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <Header title="Image Matches" />
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded m-4">
            {error}
          </div>
        )}
        
        <div className="p-4">
          <div className="bg-white rounded-lg shadow mb-6">
            <div className="p-4 border-b">
              <h2 className="text-lg font-medium text-gray-700">Image Matching Results</h2>
              <p className="text-sm text-gray-500 mt-1">
                View and manage image matching results between found children and lost reports.
              </p>
            </div>
            
            {matches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                {matches.map((match) => (
                  <div key={match._id} className="border rounded-lg overflow-hidden shadow-sm">
                    <div className="p-4 bg-gray-50 border-b">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium">Match #{match._id.substring(0, 8)}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          match.confidence > 0.8 ? 'bg-green-100 text-green-800' : 
                          match.confidence > 0.6 ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'
                        }`}>
                          {(match.confidence * 100).toFixed(1)}% Match
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-4">
                      <div className="flex space-x-4 mb-4">
                        <div className="w-1/2">
                          <p className="text-xs text-gray-500 mb-1">Found Child</p>
                          {match.foundImage ? (
                            <img 
                              src={`http://localhost:3001/${match.foundImage}`} 
                              alt="Found Child" 
                              className="w-full h-32 object-cover rounded"
                            />
                          ) : (
                            <div className="w-full h-32 bg-gray-200 flex items-center justify-center rounded">
                              <p className="text-gray-500 text-sm">No image</p>
                            </div>
                          )}
                        </div>
                        <div className="w-1/2">
                          <p className="text-xs text-gray-500 mb-1">Lost Child</p>
                          {match.lostImage ? (
                            <img 
                              src={`http://localhost:3001/${match.lostImage}`} 
                              alt="Lost Child" 
                              className="w-full h-32 object-cover rounded"
                            />
                          ) : (
                            <div className="w-full h-32 bg-gray-200 flex items-center justify-center rounded">
                              <p className="text-gray-500 text-sm">No image</p>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 mb-1">Match Details</p>
                        <p className="text-sm">Found: {match.foundLocation}</p>
                        <p className="text-sm">Lost: {match.lostLocation}</p>
                        <p className="text-sm">Date: {new Date(match.matchDate).toLocaleDateString()}</p>
                      </div>
                      
                      <div className="flex justify-between">
                        <button 
                          onClick={() => navigate(`/admin/matches/${match._id}`)}
                          className="bg-blue-500 hover:bg-blue-600 text-white text-sm py-1 px-3 rounded"
                        >
                          View Details
                        </button>
                        <div>
                          <button 
                            className="bg-green-500 hover:bg-green-600 text-white text-sm py-1 px-3 rounded mr-2"
                            onClick={() => {
                              // Handle confirm match
                            }}
                          >
                            Confirm
                          </button>
                          <button 
                            className="bg-red-500 hover:bg-red-600 text-white text-sm py-1 px-3 rounded"
                            onClick={() => {
                              // Handle reject match
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No image matches</h3>
                <p className="mt-1 text-sm text-gray-500">
                  No image matches have been found yet. When found children images are uploaded, they will be matched against lost reports.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageMatches;
