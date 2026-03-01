import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';

interface WeatherData {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  locationName?: string;
}

const WMO_DESCRIPTIONS: Record<number, { label: string; emoji: string }> = {
  0:  { label: 'Clear Sky',          emoji: '☀️' },
  1:  { label: 'Mainly Clear',       emoji: '🌤️' },
  2:  { label: 'Partly Cloudy',      emoji: '⛅' },
  3:  { label: 'Overcast',           emoji: '☁️' },
  45: { label: 'Foggy',              emoji: '🌫️' },
  48: { label: 'Icy Fog',            emoji: '🌫️' },
  51: { label: 'Light Drizzle',      emoji: '🌦️' },
  53: { label: 'Drizzle',            emoji: '🌦️' },
  55: { label: 'Heavy Drizzle',      emoji: '🌧️' },
  61: { label: 'Light Rain',         emoji: '🌧️' },
  63: { label: 'Rain',               emoji: '🌧️' },
  65: { label: 'Heavy Rain',         emoji: '🌧️' },
  71: { label: 'Light Snow',         emoji: '🌨️' },
  73: { label: 'Snow',               emoji: '❄️' },
  75: { label: 'Heavy Snow',         emoji: '❄️' },
  77: { label: 'Snow Grains',        emoji: '🌨️' },
  80: { label: 'Light Showers',      emoji: '🌦️' },
  81: { label: 'Showers',            emoji: '🌧️' },
  82: { label: 'Heavy Showers',      emoji: '⛈️' },
  85: { label: 'Snow Showers',       emoji: '🌨️' },
  86: { label: 'Heavy Snow Showers', emoji: '❄️' },
  95: { label: 'Thunderstorm',       emoji: '⛈️' },
  96: { label: 'Thunderstorm + Hail',emoji: '⛈️' },
  99: { label: 'Severe Thunderstorm',emoji: '🌩️' },
};

function getWeatherInfo(code: number) {
  return WMO_DESCRIPTIONS[code] ?? { label: 'Unknown', emoji: '🌡️' };
}

const REFRESH_INTERVAL = 10 * 60 * 1000; // 10 minutes
const DEFAULT_LAT = 40.7128;
const DEFAULT_LON = -74.006;

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);

  const fetchWeather = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m&wind_speed_unit=mph&temperature_unit=celsius`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      const current = data.current;
      setWeather({
        temperature: Math.round(current.temperature_2m),
        weatherCode: current.weather_code,
        windSpeed: Math.round(current.wind_speed_10m),
      });
    } catch {
      setError('Unable to load weather');
    } finally {
      setLoading(false);
    }
  }, []);

  // Get geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const c = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setCoords(c);
          fetchWeather(c.lat, c.lon);
        },
        () => {
          const c = { lat: DEFAULT_LAT, lon: DEFAULT_LON };
          setCoords(c);
          fetchWeather(c.lat, c.lon);
        },
        { timeout: 8000 }
      );
    } else {
      const c = { lat: DEFAULT_LAT, lon: DEFAULT_LON };
      setCoords(c);
      fetchWeather(c.lat, c.lon);
    }
  }, [fetchWeather]);

  // Auto-refresh every 10 minutes
  useEffect(() => {
    if (!coords) return;
    const timer = setInterval(() => {
      fetchWeather(coords.lat, coords.lon);
    }, REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [coords, fetchWeather]);

  const handleRefresh = () => {
    if (coords) fetchWeather(coords.lat, coords.lon);
  };

  const info = weather ? getWeatherInfo(weather.weatherCode) : null;

  return (
    <div className="glass-panel rounded-2xl px-3 py-3 sm:px-5 sm:py-4 min-w-[140px] sm:min-w-[180px] select-none">
      {loading && !weather && (
        <div className="flex items-center gap-2 text-white/60 text-xs sm:text-sm">
          <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
          <span>Loading…</span>
        </div>
      )}

      {error && !weather && (
        <div className="text-white/60 text-xs sm:text-sm">
          <span>⚠️ {error}</span>
          <button
            onClick={handleRefresh}
            className="ml-2 text-blue-300 hover:text-blue-200 underline text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {weather && info && (
        <div>
          <div className="flex items-start justify-between gap-2 sm:gap-3">
            <div>
              <div className="text-3xl sm:text-5xl leading-none mb-1">{info.emoji}</div>
              <div className="text-white font-semibold text-xs sm:text-sm text-shadow-strong mt-1">
                {info.label}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl sm:text-4xl font-bold text-white text-glow leading-none">
                {weather.temperature}°
              </div>
              <div className="text-white/60 text-[10px] sm:text-xs mt-1">
                {weather.windSpeed} mph wind
              </div>
            </div>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="mt-2 flex items-center gap-1 text-white/40 hover:text-white/70 transition-colors text-[10px] sm:text-xs min-h-[44px] sm:min-h-0"
            aria-label="Refresh weather"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      )}
    </div>
  );
}
