import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { toast } from 'react-toastify';
import { FiPlus, FiX } from 'react-icons/fi';
import { weatherAPI, setAuthToken } from '../../services/api';
import './Compare.css';

const Compare = () => {
  const [cities, setCities] = useState(['']);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  const addCity = () => {
    if (cities.length < 5) {
      setCities([...cities, '']);
    } else {
      toast.warning('Maximum 5 cities can be compared');
    }
  };

  const removeCity = (index) => {
    if (cities.length > 1) {
      setCities(cities.filter((_, i) => i !== index));
    }
  };

  const updateCity = (index, value) => {
    const newCities = [...cities];
    newCities[index] = value;
    setCities(newCities);
  };

  const handleCompare = async (e) => {
    e.preventDefault();

    const validCities = cities.filter(city => city.trim() !== '');
    
    if (validCities.length < 2) {
      toast.error('Please enter at least 2 cities to compare');
      return;
    }

    setLoading(true);
    try {
      if (isAuthenticated) {
        const token = await getAccessTokenSilently();
        setAuthToken(token);
      }

      const response = await weatherAPI.compareWeather(validCities);
      setComparison(response.data);
      toast.success('Comparison completed!');
    } catch (error) {
      toast.error(error.message || 'Failed to compare cities');
      setComparison(null);
    } finally {
      setLoading(false);
    }
  };

  const getComfortColor = (score) => {
    if (score >= 90) return '#2ecc71';
    if (score >= 75) return '#3498db';
    if (score >= 60) return '#f39c12';
    if (score >= 45) return '#e67e22';
    if (score >= 30) return '#e74c3c';
    return '#c0392b';
  };

  return (
    <div className="compare-page">
      <div className="container">
        <div className="page-header">
          <h1>Compare Weather</h1>
          <p>Compare weather conditions and comfort index across multiple cities</p>
        </div>

        <div className="compare-card card">
          <form onSubmit={handleCompare}>
            <div className="cities-input-container">
              {cities.map((city, index) => (
                <div key={index} className="city-input-group">
                  <input
                    type="text"
                    className="input"
                    placeholder={`City ${index + 1}`}
                    value={city}
                    onChange={(e) => updateCity(index, e.target.value)}
                    disabled={loading}
                  />
                  {cities.length > 1 && (
                    <button
                      type="button"
                      className="btn-remove"
                      onClick={() => removeCity(index)}
                      disabled={loading}
                    >
                      <FiX />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="compare-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={addCity}
                disabled={loading || cities.length >= 5}
              >
                <FiPlus /> Add City
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Comparing...' : 'Compare Cities'}
              </button>
            </div>
          </form>
        </div>

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        )}

        {comparison && !loading && (
          <div className="comparison-results fade-in">
            {comparison.bestComfort && (
              <div className="best-comfort-banner">
                <span className="banner-icon">🏆</span>
                <div className="banner-content">
                  <h3>Best Conditions</h3>
                  <p>
                    <strong>{comparison.bestComfort.city}</strong> has the highest comfort index 
                    with a score of <strong>{comparison.bestComfort.score}</strong> 
                    ({comparison.bestComfort.level})
                  </p>
                </div>
              </div>
            )}

            <div className="comparison-grid">
              {comparison.comparison.map((result, index) => (
                <div key={index} className="comparison-card card">
                  {result.success ? (
                    <>
                      <div className="city-header">
                        <h2>{result.data.city}</h2>
                        <p>{result.data.country}</p>
                      </div>

                      <div className="weather-summary">
                        <div className="temp-display">
                          <span className="temp-value">
                            {Math.round(result.data.temperature.current)}°
                          </span>
                          <span className="temp-desc">
                            {result.data.weather.description}
                          </span>
                        </div>
                      </div>

                      <div className="weather-stats">
                        <div className="stat">
                          <span className="stat-label">Feels Like</span>
                          <span className="stat-value">
                            {Math.round(result.data.temperature.feels_like)}°C
                          </span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Humidity</span>
                          <span className="stat-value">{result.data.humidity}%</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Wind</span>
                          <span className="stat-value">{result.data.wind.speed} m/s</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Pressure</span>
                          <span className="stat-value">{result.data.pressure} hPa</span>
                        </div>
                      </div>

                      <div className="comfort-display">
                        <div className="comfort-circle-small" style={{
                          background: `conic-gradient(${getComfortColor(result.data.comfortIndex.score)} ${result.data.comfortIndex.score}%, #f0f0f0 0)`
                        }}>
                          <div className="comfort-inner">
                            <span className="comfort-score-small">
                              {result.data.comfortIndex.score}
                            </span>
                          </div>
                        </div>
                        <div className="comfort-details">
                          <span className={`badge badge-${result.data.comfortIndex.level.toLowerCase().replace(' ', '-')}`}>
                            {result.data.comfortIndex.level}
                          </span>
                          <p className="comfort-desc-small">
                            {result.data.comfortIndex.description}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="error-state">
                      <h3>{result.city}</h3>
                      <p className="error-text">❌ {result.error}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!comparison && !loading && (
          <div className="info-message">
            <p>Add cities above and click "Compare Cities" to see detailed weather comparison.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Compare;
