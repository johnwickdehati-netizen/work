import React, { useState, useEffect } from 'react';
import * as api from './api'; // Import the new API service

// Tailwind CSS is assumed to be available.
// It is used for styling all components.

// --- API Service and Utility Hooks ---
const useApi = (apiCall) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(...args);
      setData(response);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, execute };
};

// --- Custom Modal/Message Box Component (to replace alert()) ---
const MessageBox = ({ message, onClose }) => {
  if (!message) return null;
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-2xl max-w-sm w-full">
        <p className="text-gray-900 dark:text-gray-100 text-center text-lg mb-4 whitespace-pre-wrap">{message}</p>
        <button
          onClick={onClose}
          className="w-full py-2 rounded-lg bg-blue-500 text-white font-bold hover:bg-blue-600 transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
};

// --- Auth Component (Sign In / Register) ---
const Auth = ({ setIsAuthenticated }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [message, setMessage] = useState(null);

  const { loading: registerLoading, execute: register } = useApi(api.registerUser);
  const { loading: verifyLoading, execute: verify } = useApi(api.verifyUser);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register(phoneNumber);
      setIsOtpSent(true);
      setMessage('OTP has been sent to your phone. Please enter it to verify.');
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verify(phoneNumber, otp);
      setIsAuthenticated(true);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-gray-900 dark:text-gray-100">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">
        {isOtpSent ? 'Verify Your Phone Number' : 'Sign In / Register'}
      </h2>
      {!isOtpSent ? (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label htmlFor="phone" className="block text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              id="phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 p-3"
              required
            />
          </div>
          <button
            type="submit"
            disabled={registerLoading}
            className="w-full py-3 rounded-lg bg-blue-500 text-white font-bold text-lg hover:bg-blue-600 transition-colors disabled:bg-gray-400"
          >
            {registerLoading ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="otp" className="block text-sm font-medium">OTP</label>
            <input
              type="text"
              id="otp"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 p-3"
              required
            />
          </div>
          <button
            type="submit"
            disabled={verifyLoading}
            className="w-full py-3 rounded-lg bg-green-500 text-white font-bold text-lg hover:bg-green-600 transition-colors disabled:bg-gray-400"
          >
            {verifyLoading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
      )}
      <MessageBox message={message} onClose={() => setMessage(null)} />
    </div>
  );
};

// --- Core App Components ---
const ThreatMap = ({ reports, setReports }) => {
  const [location, setLocation] = useState({ latitude: 0, longitude: 0 });
  const fetchAllReports = useApi(api.fetchReports);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
        (err) => console.error(`Error getting location: ${err.message}`)
      );
    }
    fetchAllReports.execute().then(data => setReports(data || []));
  }, []);

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Threat Map</h2>
      
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md mb-6">
        <div className="w-full h-96 rounded-xl relative overflow-hidden flex items-center justify-center bg-gray-300 dark:bg-gray-700">
          <p className="text-gray-600 dark:text-gray-400 text-center p-4">
            A map would be displayed here. The red dots indicate reported hazards.
          </p>
          {reports.map((report) => (
            <div
              key={report.id}
              className="absolute p-1 rounded-full bg-red-500 animate-pulse border-2 border-white cursor-pointer"
              style={{
                top: `${(report.latitude + 90) / 180 * 100}%`,
                left: `${(report.longitude + 180) / 360 * 100}%`,
              }}
              title={report.description}
            ></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.length > 0 ? (
          reports.map((report) => (
            <div key={report.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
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
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {new Date(report.created_at).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-500">No reports found.</p>
        )}
      </div>
    </div>
  );
};

const Announce = ({ setReports }) => {
  const [location, setLocation] = useState({ latitude: 0, longitude: 0 });
  const [form, setForm] = useState({ description: '', image: null });
  const [message, setMessage] = useState(null);
  
  const { loading, execute: submit } = useApi(api.submitReport);

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    setForm(prev => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
        (err) => setMessage(`Error getting location: ${err.message}`)
      );
    } else {
      setMessage("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submit({ ...form, latitude: location.latitude, longitude: location.longitude });
      setForm({ description: '', image: null }); // Reset form
      setMessage('Report submitted successfully!');
      const data = await api.fetchReports();
      setReports(data);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Announce a New Hazard</h2>
      <section className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="description" className="block text-sm font-medium">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleFormChange}
              rows="3"
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 p-3"
              required
            ></textarea>
          </div>
          
          <div>
            <label htmlFor="image" className="block text-sm font-medium">Image</label>
            <input
              type="file"
              id="image"
              name="image"
              onChange={handleFormChange}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              required
            />
          </div>
          
          <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="w-full md:w-1/2">
              <label className="block text-sm font-medium">Your Location</label>
              <div className="flex items-center mt-1 space-x-2 text-sm font-semibold">
                <span>{`Lat: ${location.latitude.toFixed(6)}`}</span>
                <span>{`Lon: ${location.longitude.toFixed(6)}`}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={getCurrentLocation}
              className="w-full md:w-auto px-4 py-2 rounded-lg bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors"
            >
              Get Current Location
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-green-500 text-white font-bold text-lg hover:bg-green-600 transition-colors disabled:bg-gray-400"
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </section>
      <MessageBox message={message} onClose={() => setMessage(null)} />
    </div>
  );
};

const LiveFeed = () => {
  const mockFeed = [
    { title: "Coastal Warning: Storm Surge Expected", source: "Disaster Management Authority", date: "2 hours ago" },
    { title: "Fishing restrictions imposed due to high tides", source: "Local News Channel", date: "5 hours ago" },
    { title: "Verified: Oil spill spotted near shoreline", source: "Verified Official", date: "1 day ago" },
    { title: "Weather Advisory: Heavy rainfall approaching", source: "Meteorological Department", date: "10 hours ago" },
  ];

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">Live Feed</h2>
      <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl">
        <ul className="space-y-4">
          {mockFeed.map((item, index) => (
            <li key={index} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
              <h3 className="font-semibold text-lg">{item.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Source: <span className="font-medium">{item.source}</span>
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.date}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const Search = ({ setReports, setCurrentView }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCitySearch, setIsCitySearch] = useState(true);
  const [searchMessage, setSearchMessage] = useState(null);

  const { loading, execute } = useApi(api.searchReports);

  const handleSearch = async (e) => {
    e.preventDefault();
    setSearchMessage(null);
    if (isCitySearch) {
      const cityData = {
        'Mumbai': { lat: 19.0760, lon: 72.8777, height: '14m', climate: 'Tropical wet and dry', history: 'Floods, cyclones' },
        'New York': { lat: 40.7128, lon: -74.0060, height: '10m', climate: 'Humid subtropical', history: 'Hurricanes, storm surges' },
      };
      
      const city = cityData[searchTerm.trim()];
      if (city) {
        try {
          const reportsInCity = await execute(city.lat, city.lon, 50000);
          setReports(reportsInCity || []);
          setSearchMessage(`City Found: ${searchTerm}\nHeight: ${city.height}\nClimate: ${city.climate}\nHistory: ${city.history}`);
          setCurrentView('threatMap');
        } catch (err) {
          setSearchMessage(`Search failed: ${err.message}`);
        }
      } else {
        setSearchMessage("City not found. Please try 'Mumbai' or 'New York'.");
      }
    } else {
      const threatData = {
        'Cyclone': { lat: 10.0, lon: 80.0, radius: 100000 },
        'Oil Spill': { lat: 30.0, lon: -90.0, radius: 50000 },
      };
      
      const threat = threatData[searchTerm.trim()];
      if (threat) {
        try {
          const reportsByThreat = await execute(threat.lat, threat.lon, threat.radius);
          setReports(reportsByThreat || []);
          setSearchMessage(`Threat Found: ${searchTerm}. Showing relevant reports.`);
          setCurrentView('threatMap');
        } catch (err) {
          setSearchMessage(`Search failed: ${err.message}`);
        }
      } else {
        setSearchMessage("Threat not found. Please try 'Cyclone' or 'Oil Spill'.");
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
              className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                isCitySearch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
              }`}
            >
              Search by City
            </button>
            <button
              type="button"
              onClick={() => setIsCitySearch(false)}
              className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
                !isCitySearch ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
              }`}
            >
              Search by Threat
            </button>
          </div>
          <div>
            <label htmlFor="search-input" className="block text-sm font-medium">
              {isCitySearch ? 'Coastal City Name (e.g., Mumbai)' : 'Threat Type (e.g., Cyclone)'}
            </label>
            <input
              type="text"
              id="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 p-3"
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
      <MessageBox message={searchMessage} onClose={() => setSearchMessage(null)} />
    </div>
  );
};

const Account = () => {
  const mockUser = {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    posts: 12,
    social: {
      twitter: "@janedoe_marine",
      instagram: "janedoe_ocean",
    },
  };

  return (
    <div className="p-4 md:p-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-blue-600 dark:text-blue-400">My Account</h2>
      <section className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center text-4xl">
            👤
          </div>
          <div>
            <h3 className="text-xl font-semibold">{mockUser.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{mockUser.email}</p>
          </div>
        </div>
        
        <div>
          <h4 className="font-semibold text-lg">My Posts</h4>
          <p className="text-3xl font-bold mt-1 text-blue-600 dark:text-blue-400">{mockUser.posts}</p>
        </div>
        
        <div className="space-y-2">
          <h4 className="font-semibold text-lg">Associated Social Media</h4>
          {mockUser.social.twitter && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Twitter: <span className="font-medium text-blue-500">{mockUser.social.twitter}</span>
            </p>
          )}
          {mockUser.social.instagram && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Instagram: <span className="font-medium text-purple-500">{mockUser.social.instagram}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

// Import Dashboard component
import Dashboard from './Dashboard.jsx';

// --- Main App Component ---
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard'); // Set dashboard as default view
  const [reports, setReports] = useState([]);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'threatMap':
        return <ThreatMap reports={reports} setReports={setReports} />;
      case 'announce':
        return <Announce setReports={setReports} />;
      case 'liveFeed':
        return <LiveFeed />;
      case 'search':
        return <Search setReports={setReports} setCurrentView={setCurrentView} />;
      case 'account':
        return <Account />;
      default:
        return <Dashboard />;
    }
  };

  const NavItem = ({ icon, label, onClick, isActive }) => (
    <button
      onClick={onClick}
      className={`flex flex-col items-center p-2 rounded-xl transition-colors ${
        isActive
          ? 'text-blue-600 dark:text-blue-400 font-bold'
          : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span className="text-xs mt-1">{label}</span>
    </button>
  );

  const BottomNav = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-lg border-t border-gray-200 dark:border-gray-700 p-2 flex justify-around items-center z-40">
      <NavItem icon="📊" label="Dashboard" onClick={() => setCurrentView('dashboard')} isActive={currentView === 'dashboard'} />
      <NavItem icon="🌐" label="Threat Map" onClick={() => setCurrentView('threatMap')} isActive={currentView === 'threatMap'} />
      <NavItem icon="📢" label="Announce" onClick={() => setCurrentView('announce')} isActive={currentView === 'announce'} />
      <NavItem icon="📰" label="Live Feed" onClick={() => setCurrentView('liveFeed')} isActive={currentView === 'liveFeed'} />
      <NavItem icon="👤" label="Account" onClick={() => setCurrentView('account')} isActive={currentView === 'account'} />
    </div>
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <Auth setIsAuthenticated={setIsAuthenticated} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans pb-20">
      {renderView()}
      <BottomNav />
    </div>
  );
};

export default App;
