import { useState } from 'react'
import './App.css'
import { fetchWeather } from './api/weatherstack'

const MODES = [
  { id: 'current', label: 'Current' },
  { id: 'historical', label: 'Historical' },
  { id: 'marine', label: 'Marine' },
]

function App() {
  const [mode, setMode] = useState('current')
  const [location, setLocation] = useState('Bengaluru')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [weather, setWeather] = useState(null)

  const handleModeChange = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const handleQuickLocation = (value) => {
    setLocation(value)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await fetchWeather({ mode, query: location, date })
      setWeather(data)
    } catch (err) {
      setWeather(null)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const showHistoricalDate = mode === 'historical'

  return (
    <div className="app-root">
      <div className="app-shell glass">
        <header className="app-header">
          <div>
            <p className="eyebrow">Weather Studio</p>
            <h1 className="title">Glassmorphic Weather Dashboard</h1>
            <p className="subtitle">
              Explore current, historical, and marine conditions in one clean, modern interface.
            </p>
          </div>
          <div className="header-badge">React · Weatherstack</div>
        </header>

        <nav className="mode-tabs" aria-label="Weather mode">
          {MODES.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`mode-tab ${mode === tab.id ? 'mode-tab--active' : ''}`}
              onClick={() => handleModeChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <form className="control-panel" onSubmit={handleSubmit}>
          <div className="control-main">
            <label className="field">
              <span className="field-label">Location</span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, country or lat,lon"
                className="text-input"
              />
            </label>

            {showHistoricalDate && (
              <label className="field">
                <span className="field-label">Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-input"
                />
              </label>
            )}
          </div>

          <div className="control-secondary">
            <div className="quick-locations">
              <span className="field-label">Quick locations</span>
              <div className="chips">
                {['Bengaluru', 'London', 'New York', 'Sydney'].map((city) => (
                  <button
                    key={city}
                    type="button"
                    className="chip"
                    onClick={() => handleQuickLocation(city)}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading ? 'Fetching weather…' : 'Get weather'}
            </button>
          </div>
        </form>

        <section className="results">
          {error && <div className="status status--error">{error}</div>}
          {!error && !weather && !loading && (
            <div className="status">
              Start by searching for a location to see detailed weather insights.
            </div>
          )}
          {loading && (
            <div className="status">Contacting Weatherstack and preparing your forecast…</div>
          )}
          {!loading && weather && !error && (
            <WeatherResults mode={mode} weather={weather} />
          )}
        </section>
      </div>
    </div>
  )
}

function WeatherResults({ mode, weather }) {
  if (mode === 'current') {
    return <CurrentWeather weather={weather} />
  }

  if (mode === 'historical') {
    return <HistoricalWeather weather={weather} />
  }

  return <MarineWeather weather={weather} />
}

function CurrentWeather({ weather }) {
  const { location, current } = weather

  if (!current) {
    return <div className="status">No current weather data available for this location.</div>
  }

  return (
    <div className="cards-grid">
      <div className="card-main glass">
        <div className="card-header">
          <div>
            <p className="eyebrow">
              {location?.name}, {location?.country}
            </p>
            <h2 className="card-title">
              {current.temperature}
              <span className="unit">°C</span>
            </h2>
            <p className="card-subtitle">{current.weather_descriptions?.[0]}</p>
          </div>
          {current.weather_icons?.[0] && (
            <img
              src={current.weather_icons[0]}
              alt={current.weather_descriptions?.[0] || 'Weather icon'}
              className="weather-icon"
            />
          )}
        </div>
        <div className="metrics-row">
          <Metric label="Feels like" value={`${current.feelslike}°C`} />
          <Metric label="Humidity" value={`${current.humidity}%`} />
          <Metric label="Wind" value={`${current.wind_speed} km/h`} />
          <Metric label="Pressure" value={`${current.pressure} mb`} />
        </div>
      </div>

      <div className="card-secondary glass">
        <h3 className="card-small-title">Additional info</h3>
        <dl className="details-grid">
          <MetricRow label="UV index" value={current.uv_index} />
          <MetricRow label="Visibility" value={`${current.visibility} km`} />
          <MetricRow label="Cloud cover" value={`${current.cloudcover}%`} />
          <MetricRow label="Observation time" value={current.observation_time} />
        </dl>
      </div>
    </div>
  )
}

function HistoricalWeather({ weather }) {
  const { location, historical } = weather

  if (!historical) {
    return <div className="status">No historical data available for this date.</div>
  }

  const [dateKey] = Object.keys(historical)
  const day = historical[dateKey]

  if (!day) {
    return <div className="status">No historical data found for this date.</div>
  }

  const avgTemp = day.avgtemp || day.temperature || day.maxtemp
  const firstHour = Array.isArray(day.hourly) ? day.hourly[0] : null

  return (
    <div className="cards-grid">
      <div className="card-main glass">
        <div className="card-header">
          <div>
            <p className="eyebrow">
              {location?.name}, {location?.country}
            </p>
            <h2 className="card-title">
              {avgTemp}
              <span className="unit">°C</span>
            </h2>
            <p className="card-subtitle">
              Historical snapshot for <span className="pill">{dateKey}</span>
            </p>
          </div>
        </div>
        <div className="metrics-row">
          <Metric label="Max temp" value={`${day.maxtemp}°C`} />
          <Metric label="Min temp" value={`${day.mintemp}°C`} />
          <Metric label="Total precipitation" value={`${day.totalprecip} mm`} />
          <Metric label="Sun hours" value={day.sunhour} />
        </div>
      </div>

      {firstHour && (
        <div className="card-secondary glass">
          <h3 className="card-small-title">Morning snapshot</h3>
          <dl className="details-grid">
            <MetricRow label="Temperature" value={`${firstHour.temperature}°C`} />
            <MetricRow label="Wind speed" value={`${firstHour.windspeed} km/h`} />
            <MetricRow label="Humidity" value={`${firstHour.humidity}%`} />
            <MetricRow label="Cloud cover" value={`${firstHour.cloudcover}%`} />
          </dl>
        </div>
      )}
    </div>
  )
}

function MarineWeather({ weather }) {
  const { location } = weather
  const marineBlock = weather.marine || weather.current || weather.data

  if (!marineBlock) {
    return (
      <div className="status">
        No marine data available for this location. Try a coastal city or lat,lon coordinates.
      </div>
    )
  }

  const waveHeight = marineBlock.wave_height || marineBlock.swell_height
  const windSpeed = marineBlock.wind_speed || marineBlock.windspeed

  return (
    <div className="cards-grid">
      <div className="card-main glass">
        <div className="card-header">
          <div>
            <p className="eyebrow">
              {location?.name || 'Marine location'} {location?.country && `· ${location.country}`}
            </p>
            <h2 className="card-title">
              {marineBlock.temperature ?? marineBlock.sea_temperature ?? '--'}
              <span className="unit">°C</span>
            </h2>
            <p className="card-subtitle">
              Sea state with wind, waves and visibility for marine planning.
            </p>
          </div>
        </div>
        <div className="metrics-row">
          <Metric label="Wave height" value={waveHeight ? `${waveHeight} m` : '—'} />
          <Metric label="Wind speed" value={windSpeed ? `${windSpeed} km/h` : '—'} />
          <Metric label="Visibility" value={marineBlock.visibility ? `${marineBlock.visibility} km` : '—'} />
          <Metric label="Pressure" value={marineBlock.pressure ? `${marineBlock.pressure} mb` : '—'} />
        </div>
      </div>

      <div className="card-secondary glass">
        <h3 className="card-small-title">Tide & conditions</h3>
        <dl className="details-grid">
          <MetricRow label="Swell period" value={marineBlock.swell_period || '—'} />
          <MetricRow label="Swell direction" value={marineBlock.swell_direction || '—'} />
          <MetricRow label="Wind direction" value={marineBlock.wind_dir || marineBlock.winddir || '—'} />
          <MetricRow label="Sea level pressure" value={marineBlock.pressure ? `${marineBlock.pressure} mb` : '—'} />
        </dl>
      </div>
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
    </div>
  )
}

function MetricRow({ label, value }) {
  return (
    <>
      <dt className="metric-row-label">{label}</dt>
      <dd className="metric-row-value">{value}</dd>
    </>
  )
}

export default App
