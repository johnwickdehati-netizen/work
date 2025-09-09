import React, { useState } from 'react';
import { useApi, submitReport } from './api.js';

const Announce = ({ setReports }) => {
  const [location, setLocation] = useState({ latitude: 0, longitude: 0 });
  const [form, setForm] = useState({
    description: '',
    image: null,
  });

  const {
    loading,
    error,
    execute: submit
  } = useApi(submitReport);

  const handleFormChange = (e) => {
    const { name, value, files } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
        },
        (err) => {
          console.error(`Error getting location: ${err.message}`);
        }
      );
    } else {
      console.error("Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submit({
        ...form,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      setForm({ description: '', image: null }); // Reset form
      // Refresh the report list in the parent component
      // Note: A more advanced solution would be to use a state manager or fetch reports in a shared context
      setReports(prev => [...prev, { ...form, latitude: location.latitude, longitude: location.longitude }]);
    } catch (err) {
      console.error(err);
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
              className="mt-1 block w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
              <div className="flex items-center mt-1 space-x-2">
                <span className="text-sm font-semibold">{`Lat: ${location.latitude.toFixed(6)}`}</span>
                <span className="text-sm font-semibold">{`Lon: ${location.longitude.toFixed(6)}`}</span>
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
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </form>
      </section>
    </div>
  );
};

export default Announce;
