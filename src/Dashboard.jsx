import React, { useState, useEffect } from 'react';
import { useApi, fetchReports, fetchSocialMediaTrends, fetchSocialMediaPosts, fetchCombinedFeed, triggerSocialMediaFetch } from './api.jsx';

const Dashboard = () => {
  const [combinedData, setCombinedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshInterval, setRefreshInterval] = useState(60); // seconds
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'reports', 'social'
  const [stats, setStats] = useState({
    totalReports: 0,
    totalSocialPosts: 0,
    totalHazards: 0,
    activeTrends: 0
  });

  // API hooks
  const combinedFeedApi = useApi(fetchCombinedFeed);
  const triggerFetchApi = useApi(triggerSocialMediaFetch);
  
  // Fetch data on component mount and at intervals
  useEffect(() => {
    fetchData();
    
    // Set up interval for periodic refresh
    const intervalId = setInterval(() => {
      fetchData();
    }, refreshInterval * 1000);
    
    // Clean up interval on component unmount
    return () => clearInterval(intervalId);
  }, [refreshInterval]);
  
  // Function to fetch all data
  const fetchData = async () => {
    setLoading(true);
    try {
      // Get combined feed data
      const data = await combinedFeedApi.execute();
      setCombinedData(data);
      
      // Update last refreshed timestamp
      setLastRefreshed(new Date());
      
      // Calculate statistics
      calculateStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  // Calculate statistics from the data
  const calculateStats = (data) => {
    const reports = data.filter(item => item.type === 'report');
    const socialPosts = data.filter(item => item.type === 'social_media_post');
    const socialTrends = data.filter(item => item.type === 'social_media_trend');
    
    // Count unique hazard types
    const uniqueHazards = new Set();
    data.forEach(item => {
      if (item.hazard_type) {
        uniqueHazards.add(item.hazard_type);
      }
    });
    
    setStats({
      totalReports: reports.length,
      totalSocialPosts: socialPosts.length,
      totalHazards: uniqueHazards.size,
      activeTrends: socialTrends.length
    });
  };
  
  // Trigger manual refresh
  const handleRefresh = async () => {
    // First trigger backend to fetch new social media data
    try {
      await triggerFetchApi.execute();
      await fetchData();
    } catch (err) {
      setError(`Failed to refresh data: ${err.message}`);
    }
  };
  
  // Format relative time
  const formatRelativeTime = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} seconds ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  };
  
  // Filter data based on active tab
  const filteredData = combinedData.filter(item => {
    if (activeTab === 'all') return true;
    if (activeTab === 'reports') return item.type === 'report';
    if (activeTab === 'social') return item.type === 'social_media_post' || item.type === 'social_media_trend';
    return true;
  });

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Unified Dashboard</h2>
      
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md text-center">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Citizen Reports</h3>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.totalReports}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md text-center">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Social Media Posts</h3>
          <p className="text-2xl font-bold text-amber-500">{stats.totalSocialPosts}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md text-center">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Trends</h3>
          <p className="text-2xl font-bold text-green-500">{stats.activeTrends}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md text-center">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Hazard Types</h3>
          <p className="text-2xl font-bold text-red-500">{stats.totalHazards}</p>
        </div>
      </div>
      
      {/* Refresh Controls */}
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Last updated: {formatRelativeTime(lastRefreshed)}
        </div>
        <div className="flex items-center space-x-2">
          <select 
            value={refreshInterval} 
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
            className="text-sm rounded-md border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="30">30s</option>
            <option value="60">1m</option>
            <option value="300">5m</option>
            <option value="600">10m</option>
          </select>
          <button 
            onClick={handleRefresh} 
            disabled={loading}
            className="px-3 py-1 text-sm rounded-md bg-blue-500 text-white hover:bg-blue-600 disabled:bg-gray-400"
          >
            {loading ? 'Refreshing...' : 'Refresh Now'}
          </button>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-4">
        <button
          onClick={() => setActiveTab('all')}
          className={`py-2 px-4 text-sm font-medium ${activeTab === 'all' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          All Data
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`py-2 px-4 text-sm font-medium ${activeTab === 'reports' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          Citizen Reports
        </button>
        <button
          onClick={() => setActiveTab('social')}
          className={`py-2 px-4 text-sm font-medium ${activeTab === 'social' ? 'border-b-2 border-blue-500 text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'}`}
        >
          Social Media
        </button>
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4" role="alert">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
        </div>
      )}
      
      {/* Loading State */}
      {loading && <p className="text-center my-4">Loading data...</p>}
      
      {/* Data Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.length > 0 ? (
          filteredData.map((item, index) => {
            // Determine item type and style accordingly
            const isReport = item.type === 'report';
            const isTrend = item.type === 'social_media_trend';
            const isPost = item.type === 'social_media_post';
            
            // Set border color based on type
            const borderColor = isReport ? 'border-red-500' : 
                               isTrend ? 'border-green-500' : 'border-amber-500';
            
            // Set badge text and style
            const badgeText = isReport ? 'Citizen Report' : 
                             isTrend ? 'Trend' : item.platform || 'Social Media';
            
            const badgeBg = isReport ? 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200' : 
                           isTrend ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200' : 
                           'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200';
            
            return (
              <div key={`${item.type}-${index}`} className={`bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 ${borderColor}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs px-2 py-1 rounded ${badgeBg}`}>
                    {badgeText}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatRelativeTime(item.created_at)}
                  </span>
                </div>
                
                {/* Image for reports */}
                {isReport && item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.description}
                    className="w-full h-40 object-cover rounded-lg mb-2"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://placehold.co/400x300/e2e8f0/64748b?text=Image+Unavailable";
                    }}
                  />
                )}
                
                {/* Content */}
                <h3 className="font-semibold text-lg mb-1">
                  {item.description || item.content || item.keyword}
                </h3>
                
                {/* Hazard Type Badge */}
                {item.hazard_type && (
                  <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded mt-1 mb-2 dark:bg-red-900/50 dark:text-red-200">
                    {item.hazard_type}
                  </span>
                )}
                
                {/* Location */}
                {(item.latitude && item.longitude) && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Lat: {item.latitude.toFixed(6)}, Lon: {item.longitude.toFixed(6)}
                  </p>
                )}
                
                {/* Relevance Score for social media */}
                {(isPost || isTrend) && item.relevance_score && (
                  <div className="mt-2">
                    <div className="text-xs text-gray-500 mb-1">Relevance Score</div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                      <div 
                        className={`h-2.5 rounded-full ${isPost ? 'bg-amber-500' : 'bg-green-500'}`} 
                        style={{ width: `${item.relevance_score * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {/* Sentiment for social media */}
                {(isPost || isTrend) && item.sentiment && (
                  <div className="mt-2 flex items-center">
                    <span className="text-xs text-gray-500 mr-2">Sentiment:</span>
                    <span className={`text-xs px-2 py-1 rounded ${item.sentiment === 'POSITIVE' ? 'bg-green-100 text-green-800' : 
                                                                  item.sentiment === 'NEGATIVE' ? 'bg-red-100 text-red-800' : 
                                                                  'bg-gray-100 text-gray-800'}`}>
                      {item.sentiment}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          !loading && <p className="text-center col-span-full text-gray-500">No data found for the selected filter.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;