import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { toast } from 'react-toastify';
import { Line } from 'react-chartjs-2';
import { analyticsAPI, setAuthToken } from '../../services/api';
import './Analytics.css';

const Analytics = () => {
  const [city, setCity] = useState('');
  const [days, setDays] = useState(7);
  const [analytics, setAnalytics] = useState(null);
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
      if (isAuthenticated) {
        const token = await getAccessTokenSilently();
        setAuthToken(token);
      }

      const response = await analyticsAPI.getComfortAnalytics(city, days);
      setAnalytics(response.data);
      toast.success(`Analytics loaded for ${response.data.city}`);
    } catch (error) {
      toast.error(error.message || 'Failed to fetch analytics');
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const chartData = analytics ? {
    labels: analytics.timeSeries?.map(item => 
      new Date(item.timestamp).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit'
      })
    ),
    datasets: [
      {
        label: 'Comfort Index Score',
        data: analytics.timeSeries?.map(item => item.score),
        borderColor: 'rgb(74, 144, 226)',
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Comfort Score'
        }
      }
    }
  };

  const getDistributionPercentage = (count, total) => {
    return total > 0 ? Math.round((count / total) * 100) : 0;
  };

  return (
    <div className="analytics-page">
      <div className="container">
        <div className="page-header">
          <h1>Weather Comfort Analytics</h1>
          <p>Analyze comfort index trends over time</p>
        </div>

        <div className="search-card card">
          <form onSubmit={handleSearch} className="analytics-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City Name</label>
                <input
                  id="city"
                  type="text"
                  className="input"
                  placeholder="Enter city name"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="days">Time Period</label>
                <select
                  id="days"
                  className="input"
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  disabled={loading}
                >
                  <option value={3}>Last 3 days</option>
                  <option value={7}>Last 7 days</option>
                  <option value={14}>Last 14 days</option>
                  <option value={30}>Last 30 days</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </form>
        </div>

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        )}

        {analytics && !loading && (
          <div className="analytics-results">
            <div className="results-header card">
              <h2>{analytics.city}</h2>
              <p className="period-info">{analytics.period}</p>
              <p className="samples-info">{analytics.statistics.samples} data points analyzed</p>
            </div>

            <div className="stats-overview">
              <div className="stat-box">
                <span className="stat-label">Average</span>
                <span className="stat-value">{analytics.statistics.average}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Maximum</span>
                <span className="stat-value">{analytics.statistics.maximum}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Minimum</span>
                <span className="stat-value">{analytics.statistics.minimum}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Trend</span>
                <span className="stat-value trend-value">
                  {analytics.trend.trend === 'improving' && '📈 Improving'}
                  {analytics.trend.trend === 'declining' && '📉 Declining'}
                  {analytics.trend.trend === 'stable' && '➡️ Stable'}
                </span>
              </div>
            </div>

            <div className="chart-card card">
              <h3>Comfort Index Over Time</h3>
              <div className="chart-container">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div className="analytics-grid">
              <div className="card">
                <h3>Best Conditions</h3>
                <div className="time-info">
                  <p className="time-label">Date & Time</p>
                  <p className="time-value">
                    {new Date(analytics.bestTime.timestamp).toLocaleString()}
                  </p>
                  <div className="comfort-badge-container">
                    <span className={`badge badge-${analytics.bestTime.level.toLowerCase().replace(' ', '-')}`}>
                      {analytics.bestTime.level}
                    </span>
                    <span className="score-badge">{analytics.bestTime.score}/100</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3>Worst Conditions</h3>
                <div className="time-info">
                  <p className="time-label">Date & Time</p>
                  <p className="time-value">
                    {new Date(analytics.worstTime.timestamp).toLocaleString()}
                  </p>
                  <div className="comfort-badge-container">
                    <span className={`badge badge-${analytics.worstTime.level.toLowerCase().replace(' ', '-')}`}>
                      {analytics.worstTime.level}
                    </span>
                    <span className="score-badge">{analytics.worstTime.score}/100</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card distribution-card">
              <h3>Comfort Level Distribution</h3>
              <div className="distribution-grid">
                {Object.entries(analytics.distribution).map(([level, count]) => {
                  const total = analytics.statistics.samples;
                  const percentage = getDistributionPercentage(count, total);
                  const labels = {
                    excellent: 'Excellent',
                    veryGood: 'Very Good',
                    good: 'Good',
                    fair: 'Fair',
                    poor: 'Poor',
                    veryPoor: 'Very Poor'
                  };
                  return (
                    <div key={level} className="distribution-item">
                      <div className="distribution-header">
                        <span className="distribution-label">{labels[level]}</span>
                        <span className="distribution-count">{count}</span>
                      </div>
                      <div className="distribution-bar">
                        <div 
                          className={`distribution-fill fill-${level}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="distribution-percentage">{percentage}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {!analytics && !loading && (
          <div className="info-message">
            <p>Enter a city name to view detailed comfort analytics and historical trends.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
