import React from 'react';
import './CityCard.css';

const CityCard = ({ city }) => {
  const getComfortLevelClass = (score) => {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'very-good';
    if (score >= 60) return 'good';
    if (score >= 45) return 'fair';
    if (score >= 30) return 'poor';
    return 'very-poor';
  };

  const getComfortEmoji = (score) => {
    if (score >= 90) return '😎';
    if (score >= 75) return '😊';
    if (score >= 60) return '🙂';
    if (score >= 45) return '😐';
    if (score >= 30) return '😕';
    return '😰';
  };

  return (
    <div className="city-card">
      <div className="city-rank">
        <span className="rank-number">#{city.rank}</span>
        {city.rank === 1 && <span className="rank-badge">🏆</span>}
        {city.rank === 2 && <span className="rank-badge">🥈</span>}
        {city.rank === 3 && <span className="rank-badge">🥉</span>}
      </div>
      
      <div className="city-header">
        <h3 className="city-name">{city.city}</h3>
        <span className="city-country">{city.country}</span>
      </div>

      <div className="weather-info">
        <div className="weather-main">
          <span className="weather-icon">{getComfortEmoji(city.comfortIndex.score)}</span>
          <div className="weather-details">
            <p className="weather-desc">{city.weather.description}</p>
            <p className="weather-temp">{Math.round(city.temperature.current)}°C</p>
          </div>
        </div>
      </div>

      <div className="comfort-section">
        <div className="comfort-score-display">
          <span className="comfort-label">Comfort Score</span>
          <span className={`comfort-score ${getComfortLevelClass(city.comfortIndex.score)}`}>
            {city.comfortIndex.score}
          </span>
        </div>
        <span className={`comfort-badge ${getComfortLevelClass(city.comfortIndex.score)}`}>
          {city.comfortIndex.level}
        </span>
      </div>

      <div className="city-metrics">
        <div className="metric">
          <span className="metric-icon">💧</span>
          <span className="metric-value">{city.humidity}%</span>
          <span className="metric-label">Humidity</span>
        </div>
        <div className="metric">
          <span className="metric-icon">💨</span>
          <span className="metric-value">{Math.round(city.windSpeed)} km/h</span>
          <span className="metric-label">Wind</span>
        </div>
        <div className="metric">
          <span className="metric-icon">👁️</span>
          <span className="metric-value">{(city.visibility / 1000).toFixed(1)} km</span>
          <span className="metric-label">Visibility</span>
        </div>
      </div>

      <div className="comfort-breakdown">
        <h4>Score Breakdown</h4>
        <div className="breakdown-items">
          <div className="breakdown-item">
            <span>Temperature:</span>
            <span>{city.comfortIndex.breakdown.temperature}/100</span>
          </div>
          <div className="breakdown-item">
            <span>Humidity:</span>
            <span>{city.comfortIndex.breakdown.humidity}/100</span>
          </div>
          <div className="breakdown-item">
            <span>Wind:</span>
            <span>{city.comfortIndex.breakdown.windSpeed}/100</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CityCard;
