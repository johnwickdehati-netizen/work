import React, { useState, useEffect } from 'react';
import { useApi, fetchCombinedFeed, triggerSocialMediaFetch } from './api';

const LiveFeed = () => {
  // Use our API hook for fetching combined feed data
  const { data: feedItems, loading, error, execute: fetchFeed } = useApi(fetchCombinedFeed);
  const [refreshInterval, setRefreshInterval] = useState(5); // minutes
  
  // Initial data fetch
  useEffect(() => {
    fetchFeed(24); // Get data from last 24 hours
    
    // Set up periodic refresh
    const intervalId = setInterval(() => {
      fetchFeed(24);
    }, refreshInterval * 60 * 1000); // Convert minutes to milliseconds
    
    return () => clearInterval(intervalId); // Cleanup on unmount
  }, [refreshInterval]);
  
  // Function to format date relative to now
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  };
  
  // Function to get appropriate icon and color based on item type
  const getItemStyle = (item) => {
    if (item.type === 'social_media') {
      return {
        icon: '🔍', // Magnifying glass for social media trends
        bgColor: 'bg-amber-50 dark:bg-amber-900/30',
        borderColor: 'border-amber-200 dark:border-amber-700'
      };
    } else {
      return {
        icon: '📢', // Megaphone for official reports
        bgColor: 'bg-blue-50 dark:bg-blue-900/30',
        borderColor: 'border-blue-200 dark:border-blue-700'
      };
    }
  };
  
  // Function to manually trigger social media data fetch
  const handleRefresh = async () => {
    try {
      await triggerSocialMediaFetch();
      fetchFeed(24); // Refresh the feed after triggering data fetch
    } catch (err) {
      console.error('Failed to refresh social media data:', err);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Live Feed</h2>
        <div className="flex items-center space-x-2">
          <select 
            className="text-sm border rounded p-1"
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(Number(e.target.value))}
          >
            <option value="1">Refresh: 1m</option>
            <option value="5">Refresh: 5m</option>
            <option value="15">Refresh: 15m</option>
            <option value="30">Refresh: 30m</option>
          </select>
          <button 
            onClick={handleRefresh}
            className="p-1 rounded bg-blue-500 text-white hover:bg-blue-600 text-sm"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh Now'}
          </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl">
        {error && (
          <div className="text-red-500 mb-4 p-3 bg-red-50 dark:bg-red-900/30 rounded">
            Error loading feed: {error}
          </div>
        )}
        
        {loading && !feedItems && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-2 text-gray-500">Loading feed data...</p>
          </div>
        )}
        
        {feedItems && feedItems.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No feed items available. Try refreshing or adjusting filters.
          </div>
        )}
        
        {feedItems && feedItems.length > 0 && (
          <ul className="space-y-4">
            {feedItems.map((item, index) => {
              const style = getItemStyle(item);
              return (
                <li 
                  key={`${item.type}-${item.id}`} 
                  className={`border-l-4 ${style.borderColor} pl-4 pb-4 ${style.bgColor} p-3 rounded-lg`}
                >
                  <div className="flex items-start">
                    <span className="text-xl mr-2">{style.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">
                        {item.type === 'social_media' 
                          ? `Trend: ${item.description.substring(0, 100)}${item.description.length > 100 ? '...' : ''}` 
                          : item.description.substring(0, 100) + (item.description.length > 100 ? '...' : '')}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Source: <span className="font-medium">
                          {item.type === 'social_media' ? item.source : 'Verified Citizen Report'}
                        </span>
                      </p>
                      {item.hazard_type && (
                        <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded mt-1 dark:bg-red-900/50 dark:text-red-200">
                          {item.hazard_type}
                        </span>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {formatRelativeTime(item.created_at)}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default LiveFeed;