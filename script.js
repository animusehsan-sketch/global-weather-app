const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weather-card');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// Weather icons mapping based on WMO Weather interpretation codes
const getWeatherIcon = (code, isDay) => {
    let iconType = 'day';
    if (!isDay) iconType = 'night';

    // Free tier uses basic icons mapped from another reliable source (WeatherAPI static icons)
    if (code === 0) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/113.png`;
    if (code === 1 || code === 2) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/116.png`;
    if (code === 3) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/119.png`;
    if (code === 45 || code === 48) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/248.png`;
    if (code >= 51 && code <= 57) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/266.png`;
    if (code >= 61 && code <= 67) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/308.png`;
    if (code >= 71 && code <= 77) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/326.png`;
    if (code >= 80 && code <= 82) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/353.png`;
    if (code >= 85 && code <= 86) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/392.png`;
    if (code >= 95 && code <= 99) return `https://cdn.weatherapi.com/weather/64x64/${iconType}/389.png`;
    
    return `https://cdn.weatherapi.com/weather/64x64/${iconType}/113.png`; // default clear
};

const getWeatherDescription = (code) => {
    const descriptions = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Fog',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        56: 'Light freezing drizzle',
        57: 'Dense freezing drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        66: 'Light freezing rain',
        67: 'Heavy freezing rain',
        71: 'Slight snow fall',
        73: 'Moderate snow fall',
        75: 'Heavy snow fall',
        77: 'Snow grains',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with hail',
        99: 'Heavy thunderstorm with hail'
    };
    return descriptions[code] || 'Unknown';
};

const formatDate = () => {
    const options = { weekday: 'long', hour: '2-digit', minute: '2-digit' };
    return new Date().toLocaleDateString('en-US', options);
};

const showLoading = () => {
    weatherCard.classList.add('hidden');
    errorMessage.classList.add('hidden');
    loadingIndicator.classList.remove('hidden');
};

const showError = (message) => {
    weatherCard.classList.add('hidden');
    loadingIndicator.classList.add('hidden');
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
};

const showWeather = (data, cityName, countryName) => {
    // Current weather data from Open-Meteo
    const current = data.current;
    
    document.getElementById('city-name').textContent = cityName;
    document.getElementById('country-name').textContent = countryName;
    document.getElementById('date-time').textContent = formatDate();
    document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
    
    document.getElementById('weather-condition').textContent = getWeatherDescription(current.weather_code);
    document.getElementById('weather-icon').src = getWeatherIcon(current.weather_code, current.is_day);
    
    document.getElementById('wind-speed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById('humidity').textContent = `${Math.round(current.relative_humidity_2m)}%`;
    document.getElementById('precipitation').textContent = `${current.precipitation} mm`;

    loadingIndicator.classList.add('hidden');
    weatherCard.classList.remove('hidden');
};

const searchCity = async (city) => {
    if (!city) return;
    
    showLoading();
    
    try {
        // First get coordinates from Geocoding API
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found. Please check your spelling.');
        }
        
        const location = geoData.results[0];
        const cityName = location.name;
        const countryName = location.country || location.country_code || 'Unknown';
        
        // Then get weather data for those coordinates
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`);
        const weatherData = await weatherResponse.json();
        
        showWeather(weatherData, cityName, countryName);
        
    } catch (error) {
        showError(error.message || 'Failed to fetch weather data. Please try again.');
    }
};

searchBtn.addEventListener('click', () => {
    searchCity(cityInput.value.trim());
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCity(cityInput.value.trim());
    }
});

// Load default city on startup
document.addEventListener('DOMContentLoaded', () => {
    searchCity('London');
});
