import React, { useState } from 'react';
import { useApi, searchReports } from './api.js';

const Search = ({ setReports }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCitySearch, setIsCitySearch] = useState(true);

  const { loading, error, execute } = useApi(searchReports);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    // This is a placeholder for a real search. In a real app,
    // you would have a more complex API for searching by city name.
    if (isCitySearch) {
      // Mock data for a city search
      const cityData = {
        'Mumbai': { lat: 19.0760, lon: 72.8777, height: '14m', climate: 'Tropical wet and dry', history: 'Floods, cyclones' },
        'New York': { lat: 40.7128, lon: -74.0060, height: '10m', climate: 'Humid subtropical', history: 'Hurricanes, storm surges' },
      };
      
      const city = cityData[searchTerm];
      if (city) {
        try {
          // Revert back to the ThreatMap view and show reports within a radius of the city
          const reportsInCity = await execute(city.lat, city.lon, 50000);
          setReports(reportsInCity);
          alert(`City Found: ${searchTerm}\nHeight: ${city.height}\nClimate: ${city.climate}\nHistory: ${city.history}`);
        } catch (err) {
          console.error("Search failed:", err);
        }
      } else {
        alert("City not found. Please try 'Mumbai' or 'New York'.");
      }
    } else {
      // Mock data for a threat-based search
      const threatData = {
        'Cyclone': { lat: 10.0, lon: 80.0, radius: 100000 },
        'Oil Spill': { lat: 30.0, lon: -90.0, radius: 50000 },
      };
      
      const threat = threatData[searchTerm];
      if (threat) {
        try {
          const reportsByThreat = await execute(threat.lat, threat.lon, threat.radius);
          setReports(reportsByThreat);
          alert(`Threat Found: ${searchTerm}. Showing relevant reports.`);
        } catch (err) {
          console.error("Search failed:", err);
        }
      } else {
        alert("Threat not found. Please try 'Cyclone' or 'Oil Spill'.");
      }
    }
  };

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Search Hazards</h2>
      <section className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex space-x-4">
            <button
              type="button"
              onClick={() => setIsCitySearch(true)}
              className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                isCitySearch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
              }`}
            >
              Search by City
            </button>
            <button
              type="button"
              onClick={() => setIsCitySearch(false)}
              className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                !isCitySearch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
              }`}
            >
              Search by Threat
            </button>
          </div>
          <div>
            <label htmlFor="search-input" className="block text-sm font-medium">
              {isCitySearch ? 'Coastal City Name' : 'Threat Type'}
            </label>
            <input
              type="text"
              id="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-green-500 text-white font-bold text-lg hover:bg-green-600 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Search;