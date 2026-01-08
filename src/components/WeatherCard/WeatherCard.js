import React from 'react';
import { 
  WiDaySunny, 
  WiCloudy, 
  WiRain, 
  WiSnow, 
  WiThunderstorm,
  WiFog,
  WiHumidity,
  WiStrongWind,
  WiBarometer
} from 'react-icons/wi';
import './WeatherCard.css';

const WeatherCard = ({ weather }) => {
  const getWeatherIcon = (main) => {
    switch (main?.toLowerCase()) {
      case 'clear':
        return <WiDaySunny />;
      case 'clouds':
        return <WiCloudy />;
      case 'rain':
      case 'drizzle':
        return <WiRain />;
      case 'snow':
        return <WiSnow />;
      case 'thunderstorm':
        return <WiThunderstorm />;
      case 'mist':
      case 'fog':
        return <WiFog />;
      default:
        return <WiDaySunny />;
    }
  };

  const getComfortBadgeClass = (level) => {
    const levelMap = {
      'Excellent': 'badge-excellent',
      'Very Good': 'badge-very-good',
      'Good': 'badge-good',
      'Fair': 'badge-fair',
      'Poor': 'badge-poor',
      'Very Poor': 'badge-very-poor'
    };
    return `badge ${levelMap[level] || 'badge-fair'}`;
  };

  return (
    <div className="weather-card fade-in">
      <div className="weather-header">
        <div className="location">
          <h2>{weather.city}</h2>
          <p>{weather.country}</p>
        </div>
        <div className="weather-icon-main">
          {getWeatherIcon(weather.weather?.main)}
        </div>
      </div>

      <div className="weather-main">
        <div className="temperature">
          <span className="temp-value">{Math.round(weather.temperature?.current)}°</span>
          <span className="temp-unit">C</span>
        </div>
        <p className="weather-description">{weather.weather?.description}</p>
        <p className="feels-like">Feels like {Math.round(weather.temperature?.feels_like)}°C</p>
      </div>

      <div className="weather-details">
        <div className="detail-item">
          <WiHumidity className="detail-icon" />
          <div>
            <p className="detail-label">Humidity</p>
            <p className="detail-value">{weather.humidity}%</p>
          </div>
        </div>
        <div className="detail-item">
          <WiStrongWind className="detail-icon" />
          <div>
            <p className="detail-label">Wind Speed</p>
            <p className="detail-value">{weather.wind?.speed} m/s</p>
          </div>
        </div>
        <div className="detail-item">
          <WiBarometer className="detail-icon" />
          <div>
            <p className="detail-label">Pressure</p>
            <p className="detail-value">{weather.pressure} hPa</p>
          </div>
        </div>
      </div>

      {weather.comfortIndex && (
        <div className="comfort-section">
          <h3>Comfort Index</h3>
          <div className="comfort-score">
            <div className="score-circle">
              <span className="score-value">{weather.comfortIndex.score}</span>
              <span className="score-max">/100</span>
            </div>
            <div className="comfort-info">
              <span className={getComfortBadgeClass(weather.comfortIndex.level)}>
                {weather.comfortIndex.level}
              </span>
              <p className="comfort-description">{weather.comfortIndex.description}</p>
              <p className="comfort-recommendation">💡 {weather.comfortIndex.recommendation}</p>
            </div>
          </div>

          <div className="comfort-breakdown">
            <h4>Breakdown</h4>
            <div className="breakdown-grid">
              <div className="breakdown-item">
                <span className="breakdown-label">Temperature</span>
                <div className="breakdown-bar">
                  <div 
                    className="breakdown-fill" 
                    style={{ width: `${weather.comfortIndex.breakdown?.temperature}%` }}
                  ></div>
                </div>
                <span className="breakdown-value">{weather.comfortIndex.breakdown?.temperature}</span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Humidity</span>
                <div className="breakdown-bar">
                  <div 
                    className="breakdown-fill" 
                    style={{ width: `${weather.comfortIndex.breakdown?.humidity}%` }}
                  ></div>
                </div>
                <span className="breakdown-value">{weather.comfortIndex.breakdown?.humidity}</span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Wind</span>
                <div className="breakdown-bar">
                  <div 
                    className="breakdown-fill" 
                    style={{ width: `${weather.comfortIndex.breakdown?.wind}%` }}
                  ></div>
                </div>
                <span className="breakdown-value">{weather.comfortIndex.breakdown?.wind}</span>
              </div>
              <div className="breakdown-item">
                <span className="breakdown-label">Pressure</span>
                <div className="breakdown-bar">
                  <div 
                    className="breakdown-fill" 
                    style={{ width: `${weather.comfortIndex.breakdown?.pressure}%` }}
                  ></div>
                </div>
                <span className="breakdown-value">{weather.comfortIndex.breakdown?.pressure}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeatherCard;
