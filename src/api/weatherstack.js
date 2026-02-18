const API_BASE_URL = 'https://api.weatherstack.com'
const FALLBACK_KEY = 'c8acd924cc9fbeae1e55440ce6859422'

const API_KEY = import.meta.env.VITE_WEATHERSTACK_KEY || FALLBACK_KEY

export async function fetchWeather({ mode, query, date }) {
  const trimmedQuery = query.trim()

  if (!trimmedQuery) {
    throw new Error('Please enter a location.')
  }

  const params = new URLSearchParams({
    access_key: API_KEY,
    query: trimmedQuery,
  })

  let endpoint = '/current'

  if (mode === 'historical') {
    endpoint = '/historical'
    if (date) {
      params.set('historical_date', date)
    }
  } else if (mode === 'marine') {
    endpoint = '/marine'
  }

  const url = `${API_BASE_URL}${endpoint}?${params.toString()}`

  const response = await fetch(url)
  const data = await response.json()

  if (!response.ok || data.error) {
    throw new Error(data.error?.info || 'Unable to fetch weather data right now.')
  }

  return data
}

