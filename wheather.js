/* app.js
   Replace YOUR_OPENWEATHER_API_KEY with your real key.
   NOTE: For production do not embed keys in client-side code — use a server proxy or environment variables.
*/

const WEATHER_API_KEY = '512ba6ea99f6466183a170248251710'; // Replace with your WeatherAPI.com key
const checkBtn = document.getElementById('checkBtn');
const cityInput = document.getElementById('cityInput');
const pincodeInput = document.getElementById('pincodeInput');
const weatherCard = document.getElementById('weatherCard');
const cityNameEl = document.getElementById('cityName');
const conditionTextEl = document.getElementById('conditionText');
const tempEl = document.getElementById('temp');
const feelsLikeEl = document.getElementById('feelsLike');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const weatherIconEl = document.getElementById('weatherIcon');
const moodLayers = Array.from(document.querySelectorAll('.mood-layer'));

const moods = ['sunny', 'cloudy', 'rainy', 'storm', 'snow'];
let moodIndex = 0;
let moodTimer;

/* Map condition text → mood, icon, and theme */
function mapWeatherToMood(text) {
  text = text.toLowerCase();
  if (text.includes('sun')) return { mood: 'sunny', icon: '☀️', color: '#ffd166' };
  if (text.includes('cloud')) return { mood: 'cloudy', icon: '☁️', color: '#9fb0c8' };
  if (text.includes('rain')) return { mood: 'rainy', icon: '🌧️', color: '#2b7fa8' };
  if (text.includes('thunder')) return { mood: 'storm', icon: '⛈️', color: '#2c3e50' };
  if (text.includes('snow')) return { mood: 'snow', icon: '❄️', color: '#bfe9ff' };
  return { mood: 'cloudy', icon: '☁️', color: '#9fb0c8' };
}

/* Switch mood layers */
function setMood(mood) {
  moodLayers.forEach(l => l.classList.toggle('active', l.dataset.mood === mood));
}

/* Auto background cycle */
function startAutoCycle() {
  if (moodTimer) clearInterval(moodTimer);
  setMood(moods[moodIndex]);
  moodTimer = setInterval(() => {
    moodIndex = (moodIndex + 1) % moods.length;
    setMood(moods[moodIndex]);
  }, 5000);
}

/* Floating icons for realism */
function populateFloats() {
  const specs = {
    sunny: ['☀️', '🌞', '🌤️'],
    cloudy: ['☁️', '🌥️'],
    rainy: ['💧', '🌧️', '☔'],
    storm: ['⚡', '⛈️'],
    snow: ['❄️', '☃️']
  };
  moodLayers.forEach(layer => {
    const arr = specs[layer.dataset.mood] || ['☁️'];
    for (let i = 0; i < 12; i++) {
      const f = document.createElement('div');
      f.className = 'float';
      f.textContent = arr[Math.floor(Math.random() * arr.length)];
      f.style.left = Math.random() * 100 + '%';
      f.style.top = Math.random() * 100 + '%';
      f.style.fontSize = 24 + Math.random() * 40 + 'px';
      layer.appendChild(f);
    }
  });
}

/* Update weather card */
function showWeather(data) {
  const { name, sys, main, weather, wind } = data;
  const cond = weather[0].description;
  const map = mapWeatherToMood(cond);

  cityNameEl.textContent = `${name}, ${sys.country}`;
  tempEl.textContent = `${Math.round(main.temp)}°C`;
  feelsLikeEl.textContent = `Feels like ${Math.round(main.feels_like)}°C`;
  conditionTextEl.textContent = cond;
  humidityEl.textContent = `${main.humidity}%`;
  windEl.textContent = `${wind.speed.toFixed(1)} m/s`;
  weatherIconEl.textContent = map.icon;

  document.documentElement.style.setProperty('--accent', map.color);
  setMood(map.mood);

  weatherCard.classList.remove('hidden');
}

/* Fetch from WeatherAPI.com */
async function fetchWeather({ city, pincode }) {
  try {
    let location = city || pincode;
    if (!location || !location.trim()) throw new Error('Please enter a city or pincode.');

    const url = `https://api.weatherapi.com/v1/current.json?key=${WEATHER_API_KEY}&q=${encodeURIComponent(location.trim())}&aqi=no`;

    checkBtn.disabled = true;
    checkBtn.textContent = 'Checking…';

    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch weather.');

    const d = await res.json();
    showWeather({
      name: d.location.name,
      sys: { country: d.location.country },
      main: {
        temp: d.current.temp_c,
        feels_like: d.current.feelslike_c,
        humidity: d.current.humidity
      },
      weather: [{ description: d.current.condition.text }],
      wind: { speed: d.current.wind_kph / 3.6 }
    });
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    checkBtn.disabled = false;
    checkBtn.textContent = 'Check Current Weather';
  }
}

/* Event bindings */
checkBtn.addEventListener('click', () => fetchWeather({ city: cityInput.value, pincode: pincodeInput.value }));
[cityInput, pincodeInput].forEach(i => i.addEventListener('keydown', e => e.key === 'Enter' && checkBtn.click()));

/* Init */
populateFloats();
startAutoCycle();
