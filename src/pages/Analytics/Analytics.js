import React, { useState, useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { toast } from 'react-toastify';
import createApiClient from '../../utils/apiClient';
import Button from '../../components/Button/Button';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import SearchInput from '../../components/SearchInput/SearchInput';
import FilterButton from '../../components/FilterButton/FilterButton';
import Card from '../../components/Card/Card';
import CityCard from '../../components/CityCard/CityCard';
import './Analytics.css';

const Analytics = () => {
  const { getAccessTokenSilently } = useAuth0();
  const [citiesData, setCitiesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [cacheInfo, setCacheInfo] = useState(null);

  useEffect(() => {
    fetchAllCitiesWeather();
    fetchCacheInfo();
  }, []);

  const fetchAllCitiesWeather = async () => {
    setLoading(true);
    try {
      const api = createApiClient(getAccessTokenSilently);
      const response = await api.get('/weather/all-cities');
      if (response.data && response.data.totalCities > 0) {
        setCitiesData(response.data);
        toast.success(`Loaded weather data for ${response.data.totalCities} cities`);
      } else {
        toast.error('No weather data available. Please check your API key and try again.');
        setCitiesData(null);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch cities weather data');
      setCitiesData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchCacheInfo = async () => {
    try {
      const api = createApiClient(getAccessTokenSilently);
      const response = await api.get('/weather/cache/debug');
      setCacheInfo(response.data);
    } catch (error) {
      console.error('Failed to fetch cache info:', error);
    }
  };

  const handleRefresh = async () => {
    await fetchAllCitiesWeather();
    await fetchCacheInfo();
  };

  const handleClearCache = async () => {
    try {
      const api = createApiClient(getAccessTokenSilently);
      await api.post('/weather/cache/flush');
      toast.success('Cache cleared successfully');
      await handleRefresh();
    } catch (error) {
      toast.error('Failed to clear cache');
    }
  };

  const filteredCities = citiesData?.cities?.filter(city => {
    const matchesSearch = city.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         city.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterLevel === 'all' || 
                         city.comfortIndex.level.toLowerCase().replace(' ', '-') === filterLevel;
    return matchesSearch && matchesFilter;
  }) || [];

  const filterOptions = [
    { value: 'all', label: 'All' },
    { value: 'excellent', label: 'Excellent' },
    { value: 'very-good', label: 'Very Good' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' }
  ];

  return (
    <div className="analytics-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <h1>🌍 Global Weather Comfort Index</h1>
          <p>Real-time weather comfort rankings for cities worldwide</p>
        </div>

        {/* Cache Info & Controls */}
        {cacheInfo && (
          <div className="cache-info-card">
            <div className="cache-stats">
              <span>Cache: {cacheInfo.stats.hitRate} hit rate</span>
              <span>•</span>
              <span>{cacheInfo.stats.keys} keys cached</span>
            </div>
            <div className="cache-controls">
              <Button 
                onClick={handleRefresh} 
                variant="secondary" 
                disabled={loading}
                icon="🔄"
              >
                Refresh
              </Button>
              <Button 
                onClick={handleClearCache} 
                variant="outline" 
                disabled={loading}
                icon="🗑️"
              >
                Clear Cache
              </Button>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        {citiesData && citiesData.summary && !loading && (
          <div className="summary-cards">
            <Card hover className="summary-card-wrapper">
              <div className="summary-icon">🏆</div>
              <div className="summary-content">
                <h3>Most Comfortable</h3>
                <p className="summary-city">{citiesData.summary.mostComfortable?.city || 'N/A'}</p>
                <span className="summary-score">{citiesData.summary.mostComfortable?.comfortIndex?.score || 0}/100</span>
              </div>
            </Card>
            <Card hover className="summary-card-wrapper">
              <div className="summary-icon">📊</div>
              <div className="summary-content">
                <h3>Average Score</h3>
                <p className="summary-value">{citiesData.summary.averageComfortScore || 0}</p>
                <span className="summary-label">Across all cities</span>
              </div>
            </Card>
            <Card hover className="summary-card-wrapper">
              <div className="summary-icon">🌡️</div>
              <div className="summary-content">
                <h3>Least Comfortable</h3>
                <p className="summary-city">{citiesData.summary.leastComfortable?.city || 'N/A'}</p>
                <span className="summary-score">{citiesData.summary.leastComfortable?.comfortIndex?.score || 0}/100</span>
              </div>
            </Card>
          </div>
        )}

        {/* Filters */}
        <div className="filters-section">
          <div className="search-box">
            <SearchInput
              placeholder="Search by city or country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-buttons">
            {filterOptions.map(option => (
              <FilterButton
                key={option.value}
                active={filterLevel === option.value}
                onClick={() => setFilterLevel(option.value)}
              >
                {option.label}
              </FilterButton>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <LoadingSpinner message="Loading weather data..." size="large" />
        )}

        {/* Cities List */}
        {!loading && filteredCities.length > 0 && (
          <div className="cities-grid">
            {filteredCities.map((city) => (
              <CityCard key={city.rank} city={city} />
            ))}
          </div>
        )}

        {!loading && filteredCities.length === 0 && (
          <div className="no-results">
            <p>No cities match your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
