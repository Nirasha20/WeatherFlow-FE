import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { FiSearch, FiMapPin } from 'react-icons/fi';
import { toast } from 'react-toastify';
import WeatherCard from '../../components/WeatherCard/WeatherCard';
import { weatherAPI, setAuthToken } from '../../services/api';
import './Home.css';

const Home = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!city.trim()) {
      toast.error('Please enter a city name');
      return;
    }

    setLoading(true);
    try {
      // Get token if authenticated
      if (isAuthenticated) {
        const token = await getAccessTokenSilently();
        setAuthToken(token);
      }

      const response = await weatherAPI.getCurrentWeather(city);
      setWeather(response.data);
      toast.success(`Weather data loaded for ${response.data.city}`);
    } catch (error) {
      toast.error(error.message || 'Failed to fetch weather data');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          if (isAuthenticated) {
            const token = await getAccessTokenSilently();
            setAuthToken(token);
          }

          const response = await weatherAPI.getWeatherByCoordinates(
            position.coords.latitude,
            position.coords.longitude
          );
          setWeather(response.data);
          setCity(response.data.city);
          toast.success(`Weather data loaded for your location`);
        } catch (error) {
          toast.error(error.message || 'Failed to fetch weather data');
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        toast.error('Unable to retrieve your location');
        setLoading(false);
      }
    );
  };

  return (
    <div className="home-page">
      <div className="container">
        <div className="hero-section">
          <h1 className="hero-title">WeatherFlow Analytics</h1>
          <p className="hero-subtitle">
            Get real-time weather data with our custom Comfort Index
          </p>
          
          <div className="search-section">
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <FiSearch className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="Enter city name (e.g., London, Paris)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary search-btn"
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Search'}
              </button>
              <button
                type="button"
                className="btn btn-outline location-btn"
                onClick={handleCurrentLocation}
                disabled={loading}
              >
                <FiMapPin /> Use My Location
              </button>
            </form>
          </div>
        </div>

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        )}

        {weather && !loading && (
          <div className="weather-result">
            <WeatherCard weather={weather} />
          </div>
        )}

        {!weather && !loading && (
          <div className="welcome-info">
            <div className="info-cards">
              <div className="info-card">
                <h3>🌤️ Real-Time Data</h3>
                <p>Get accurate weather information from OpenWeatherMap API</p>
              </div>
              <div className="info-card">
                <h3>📊 Custom Comfort Index</h3>
                <p>Our proprietary algorithm analyzes temperature, humidity, wind, and pressure</p>
              </div>
              <div className="info-card">
                <h3>🔐 Secure & Fast</h3>
                <p>Auth0 authentication with efficient caching for optimal performance</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
