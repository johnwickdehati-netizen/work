import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useApi, fetchReports, searchReports, fetchSocialMediaTrends, fetchSocialMediaPosts } from './api.js';

const ThreatMap = ({ reports, setReports }) => {
  const [location, setLocation] = useState({ latitude: 0, longitude: 0 });
  const [search, setSearch] = useState({ latitude: '', longitude: '', radius: 1000 });
  const [showFilters, setShowFilters] = useState(false);
  const [socialMediaData, setSocialMediaData] = useState([]);
  const [dataSource, setDataSource] = useState('all'); // 'all', 'reports', 'social'

  const {
    loading: searchLoading,
    error: searchError,
    execute: searchApi
  } = useApi(searchReports);

  const fetchAllReports = useApi(fetchReports);
  const fetchTrends = useApi(fetchSocialMediaTrends);
  const fetchPosts = useApi(fetchSocialMediaPosts);

  // Get user's current location on initial load and fetch data
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setSearch({ ...search, latitude, longitude });
        },
        (err) => {
          console.error(`Error getting location: ${err.message}`);
        }
      );
    }
    
    // Fetch both reports and social media data
    fetchAllReports.execute().then(data => setReports(data));
    fetchSocialMediaData();
  }, []);
  
  // Function to fetch social media data
  const fetchSocialMediaData = async () => {
    try {
      // Fetch both trends and posts
      const trends = await fetchTrends.execute();
      const posts = await fetchPosts.execute(null, null, null, 0.7); // Only fetch posts with relevance > 0.7
      
      // Combine and format the data
      const formattedData = [...trends, ...posts].map(item => {
        // Skip items without location data
        if (!item.latitude || !item.longitude) return null;
        
        return {
          id: item.id,
          latitude: item.latitude,
          longitude: item.longitude,
          description: item.keyword || item.content,
          created_at: item.created_at,
          type: 'social_media',
          source: item.keyword ? 'Trend' : item.platform,
          hazard_type: item.hazard_type,
          relevance_score: item.relevance_score,
          sentiment: item.sentiment
        };
      }).filter(Boolean); // Remove null entries
      
      setSocialMediaData(formattedData);
    } catch (err) {
      console.error('Error fetching social media data:', err);
    }
  };

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearch(prev => ({ ...prev, [name]: value }));
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    try {
      const { latitude, longitude, radius } = search;
      if (!latitude || !longitude) {
        throw new Error("Please enter a valid location for search.");
      }
      const data = await searchApi(latitude, longitude, radius);
      setReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Threat Map</h2>
      
      {/* Data Source Toggle */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md mb-6">
        <div className="flex justify-center mb-4">
          <div className="inline-flex rounded-md shadow-sm" role="group">
            <button
              type="button"
              onClick={() => setDataSource('all')}
              className={`px-4 py-2 text-sm font-medium rounded-l-lg ${dataSource === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
            >
              All Data
            </button>
            <button
              type="button"
              onClick={() => setDataSource('reports')}
              className={`px-4 py-2 text-sm font-medium ${dataSource === 'reports' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
            >
              Citizen Reports
            </button>
            <button
              type="button"
              onClick={() => setDataSource('social')}
              className={`px-4 py-2 text-sm font-medium rounded-r-lg ${dataSource === 'social' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
            >
              Social Media
            </button>
          </div>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-full py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          {showFilters ? 'Hide Filters' : 'Show Filters & Search'}
        </button>
        
        {showFilters && (
          <form onSubmit={handleSearchSubmit} className="mt-4 space-y-4">
            <div className="flex flex-col md:flex-row md:space-x-4">
              <input
                type="number"
                step="0.000001"
                placeholder="Search Latitude"
                name="latitude"
                value={search.latitude}
                onChange={handleSearchChange}
                className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                required
              />
              <input
                type="number"
                step="0.000001"
                placeholder="Search Longitude"
                name="longitude"
                value={search.longitude}
                onChange={handleSearchChange}
                className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                required
              />
              <input
                type="number"
                placeholder="Radius (m)"
                name="radius"
                value={search.radius}
                onChange={handleSearchChange}
                className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <button
              type="submit"
              disabled={searchLoading}
              className="w-full py-2 rounded-lg bg-purple-500 text-white font-semibold hover:bg-purple-600 transition-colors disabled:bg-gray-400"
            >
              {searchLoading ? 'Searching...' : 'Search Reports'}
            </button>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => {
                  fetchAllReports.execute().then(data => setReports(data));
                  fetchSocialMediaData();
                }}
                className="flex-1 py-2 rounded-lg bg-gray-500 text-white font-semibold hover:bg-gray-600 transition-colors mt-2"
              >
                Refresh All Data
              </button>
              <button
                type="button"
                onClick={fetchSocialMediaData}
                className="flex-1 py-2 rounded-lg bg-amber-500 text-white font-semibold hover:bg-amber-600 transition-colors mt-2"
              >
                Refresh Social Media
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Map display area */}
      <div className="w-full h-96 bg-gray-300 dark:bg-gray-700 rounded-xl mb-6 overflow-hidden">
        <MapContainer
          center={[location.latitude || 0, location.longitude || 0]}
          zoom={location.latitude && location.longitude ? 10 : 2}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {/* Report markers */}
          {(dataSource === 'all' || dataSource === 'reports') && reports.map((report, index) => (
            <Marker
              key={`report-${index}`}
              position={[report.latitude, report.longitude]}
              icon={L.icon({
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                shadowSize: [41, 41]
              })}
            >
              <Popup>
                <div>
                  <strong>Citizen Report</strong><br />
                  {report.description}<br />
                  <span className="text-xs text-gray-500">{report.created_at}</span>
                </div>
              </Popup>
            </Marker>
          ))}
          {/* Social media markers */}
          {(dataSource === 'all' || dataSource === 'social') && socialMediaData.map((item, index) => (
            <Marker
              key={`social-${index}`}
              position={[item.latitude, item.longitude]}
              icon={L.divIcon({
                className: 'custom-social-marker',
                html: `<div style="background: orange; border-radius: 50%; width: 18px; height: 18px; border: 2px solid white; opacity: ${item.relevance_score || 0.7}"></div>`
              })}
            >
              <Popup>
                <div>
                  <strong>{item.source || 'Social Media'}</strong><br />
                  {item.description}<br />
                  <span className="text-xs text-gray-500">{item.created_at}</span>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Loading and error states */}
      {(fetchAllReports.loading || searchLoading || fetchTrends.loading || fetchPosts.loading) && 
        <p className="text-center my-4">Loading data...</p>
      }
      
      {(fetchAllReports.error || searchError || fetchTrends.error || fetchPosts.error) && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg mt-4" role="alert">
          <p className="font-bold">Error:</p>
          <p>{fetchAllReports.error || searchError || fetchTrends.error || fetchPosts.error}</p>
        </div>
      )}

      {/* Legend */}
      <div className="flex justify-center space-x-6 mb-4">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
          <span className="text-sm">Citizen Reports</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
          <span className="text-sm">Social Media</span>
        </div>
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Citizen Reports */}
        {(dataSource === 'all' || dataSource === 'reports') && reports.length > 0 && 
          reports.map((report, index) => (
            <div key={`report-${index}`} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-red-500">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded dark:bg-red-900/50 dark:text-red-200">
                  Citizen Report
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(report.created_at).toLocaleString()}
                </span>
              </div>
              
              <img
                src={report.image_url}
                alt={report.description}
                className="w-full h-48 object-cover rounded-lg mb-2"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://placehold.co/400x300/e2e8f0/64748b?text=Image+Unavailable";
                }}
              />
              <h3 className="font-semibold text-lg mb-1">{report.description}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Lat: {report.latitude.toFixed(6)}, Lon: {report.longitude.toFixed(6)}
              </p>
            </div>
          ))
        }
        
        {/* Social Media Data */}
        {(dataSource === 'all' || dataSource === 'social') && socialMediaData.length > 0 && 
          socialMediaData.map((item, index) => (
            <div key={`social-${index}`} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-amber-500">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded dark:bg-amber-900/50 dark:text-amber-200">
                  {item.source}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(item.created_at).toLocaleString()}
                </span>
              </div>
              
              <h3 className="font-semibold text-lg mb-1">{item.description}</h3>
              
              {item.hazard_type && (
                <span className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded mt-1 mb-2 dark:bg-red-900/50 dark:text-red-200">
                  {item.hazard_type}
                </span>
              )}
              
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Lat: {item.latitude.toFixed(6)}, Lon: {item.longitude.toFixed(6)}
              </p>
              
              {item.relevance_score && (
                <div className="mt-2">
                  <div className="text-xs text-gray-500 mb-1">Relevance Score</div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div 
                      className="bg-amber-500 h-2.5 rounded-full" 
                      style={{ width: `${item.relevance_score * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          ))
        }
        
        {/* No data message */}
        {((dataSource === 'reports' && reports.length === 0) || 
           (dataSource === 'social' && socialMediaData.length === 0) || 
           (dataSource === 'all' && reports.length === 0 && socialMediaData.length === 0)) && 
          !fetchAllReports.loading && !searchLoading && !fetchTrends.loading && !fetchPosts.loading && (
            <p className="text-center col-span-full text-gray-500">No data found for the selected filters.</p>
          )
        }
      </div>
    </div>
  );
};

export default ThreatMap;
