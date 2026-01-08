import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { toast } from 'react-toastify';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { analyticsAPI, setAuthToken } from '../../services/api';
import './Dashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getAccessTokenSilently, user } = useAuth0();

  useEffect(() => {
    fetchUserStatistics();
  }, []);

  const fetchUserStatistics = async () => {
    setLoading(true);
    try {
      const token = await getAccessTokenSilently();
      setAuthToken(token);

      const response = await analyticsAPI.getUserStatistics(30);
      setStatistics(response.data);
    } catch (error) {
      toast.error(error.message || 'Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div className="user-welcome">
            <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
            <p>Here's your weather analytics summary</p>
          </div>
        </div>

        {statistics && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🔍</div>
                <div className="stat-info">
                  <h3>{statistics.totalQueries}</h3>
                  <p>Total Queries</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🌍</div>
                <div className="stat-info">
                  <h3>{statistics.uniqueCities}</h3>
                  <p>Cities Explored</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <div className="stat-info">
                  <h3>{statistics.averageComfortScore}</h3>
                  <p>Avg Comfort Score</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📍</div>
                <div className="stat-info">
                  <h3>{statistics.mostQueriedCity?.city || 'N/A'}</h3>
                  <p>Most Queried</p>
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Recent Cities</h2>
                </div>
                <div className="card-body">
                  {statistics.citiesQueried?.length > 0 ? (
                    <ul className="cities-list">
                      {statistics.citiesQueried.slice(0, 10).map((city, index) => (
                        <li key={index} className="city-item">
                          <span className="city-name">{city}</span>
                          <span className="city-count">
                            {statistics.cityFrequency[city]} queries
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-data">No cities queried yet</p>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Activity Overview</h2>
                </div>
                <div className="card-body">
                  <div className="overview-item">
                    <span className="overview-label">Period</span>
                    <span className="overview-value">{statistics.period}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Total Cities</span>
                    <span className="overview-value">{statistics.uniqueCities}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Total Searches</span>
                    <span className="overview-value">{statistics.totalQueries}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Average Comfort</span>
                    <span className="overview-value">
                      {statistics.averageComfortScore}/100
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="info-message">
              <p>
                💡 Your data is stored securely and used only for personalized analytics. 
                Search for more cities to get better insights!
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
