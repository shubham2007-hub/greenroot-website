// ===== MOBILE MENU =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const closeMenu = document.getElementById('closeMenu');

hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
closeMenu.addEventListener('click', () => mobileMenu.classList.remove('open'));
function closeMobile() { mobileMenu.classList.remove('open'); }

// ===== BACK TO TOP =====
const backTop = document.getElementById('backTop');
window.addEventListener('scroll', () => {
  backTop.classList.toggle('visible', window.scrollY > 400);
});

// ===== PRODUCT FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    productCards.forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ===== CART =====
let cart = [];

function addToCart(name, price) {
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  renderCart();
}

function renderCart() {
  const list = document.getElementById('cartList');
  const count = document.getElementById('cartCount');
  const total = document.getElementById('cartTotal');

  list.innerHTML = cart.map(item =>
    `<li><span>${item.name} × ${item.qty}</span><span>₹${item.price * item.qty}</span></li>`
  ).join('');

  count.textContent = cart.reduce((s, i) => s + i.qty, 0);
  total.textContent = cart.reduce((s, i) => s + i.price * i.qty, 0);
}

function clearCart() {
  cart = [];
  renderCart();
}

// ===== WEATHER WIDGET =====
async function fetchWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) return;

  const API_KEY = 'demo'; // Using open-meteo (free, no key needed)
  // First get coordinates via geocoding
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      document.getElementById('weatherDesc').textContent = 'City not found. Try another name.';
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relative_humidity_2m,wind_speed_10m,precipitation_probability&timezone=auto`
    );
    const weatherData = await weatherRes.json();
    const cw = weatherData.current_weather;

    const temp = Math.round(cw.temperature);
    const wind = Math.round(cw.windspeed);
    const humidity = weatherData.hourly.relative_humidity_2m[0];
    const rain = weatherData.hourly.precipitation_probability[0];

    const icon = getWeatherIcon(cw.weathercode);
    const desc = getWeatherDesc(cw.weathercode);

    document.getElementById('weatherIcon').textContent = icon;
    document.getElementById('weatherCity').textContent = `${name}, ${country}`;
    document.getElementById('weatherDesc').textContent = desc;
    document.getElementById('weatherTemp').textContent = `${temp}°C`;

    document.getElementById('weatherDetails').innerHTML = `
      <div class="weather-detail-item"><span>💧</span><strong>${humidity}%</strong><p>Humidity</p></div>
      <div class="weather-detail-item"><span>💨</span><strong>${wind} km/h</strong><p>Wind</p></div>
      <div class="weather-detail-item"><span>🌧️</span><strong>${rain}%</strong><p>Rain Chance</p></div>
    `;

    document.getElementById('farmTip').textContent = getFarmTip(temp, humidity, rain, cw.weathercode);

  } catch (err) {
    document.getElementById('weatherDesc').textContent = 'Unable to fetch weather. Check connection.';
  }
}

function getWeatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 49) return '🌫️';
  if (code <= 69) return '🌧️';
  if (code <= 79) return '❄️';
  if (code <= 99) return '⛈️';
  return '🌤️';
}

function getWeatherDesc(code) {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 49) return 'Foggy';
  if (code <= 59) return 'Drizzle';
  if (code <= 69) return 'Rain';
  if (code <= 79) return 'Snow';
  if (code <= 89) return 'Rain Showers';
  return 'Thunderstorm';
}

function getFarmTip(temp, humidity, rain, code) {
  if (rain > 70) return '🌧️ Farm Tip: High rain probability today — avoid pesticide spraying. Consider harvesting ready crops before rainfall.';
  if (temp > 38) return '🌡️ Farm Tip: Extreme heat alert! Irrigate crops in early morning or evening. Mulch soil to retain moisture.';
  if (temp < 10) return '❄️ Farm Tip: Cold conditions ahead. Protect frost-sensitive seedlings with covers overnight.';
  if (humidity > 80) return '💧 Farm Tip: High humidity increases fungal disease risk. Ensure good air circulation in dense crops.';
  if (code === 0 && temp >= 20 && temp <= 32) return '✅ Farm Tip: Ideal farming conditions today! Great day for transplanting, spraying, or harvesting.';
  return '🌿 Farm Tip: Moderate conditions. Monitor your crops and check soil moisture levels for optimal irrigation.';
}

// Allow Enter key for weather
document.getElementById('cityInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchWeather();
});

// ===== YIELD CALCULATOR =====
const yieldData = {
  wheat:   { base: 3.2, unit: 'tonnes/acre', name: 'Wheat' },
  rice:    { base: 4.0, unit: 'tonnes/acre', name: 'Rice' },
  corn:    { base: 5.5, unit: 'tonnes/acre', name: 'Corn' },
  tomato:  { base: 18, unit: 'tonnes/acre', name: 'Tomatoes' },
  potato:  { base: 10, unit: 'tonnes/acre', name: 'Potato' },
};

function calculateYield() {
  const crop = document.getElementById('calcCrop').value;
  const area = parseFloat(document.getElementById('calcArea').value);
  const soil = parseFloat(document.getElementById('calcSoil').value);
  const irrigation = parseFloat(document.getElementById('calcIrrigation').value);

  if (!area || area <= 0) {
    document.getElementById('calcResult').innerHTML = `
      <div class="result-placeholder"><span>⚠️</span><p>Please enter a valid land area.</p></div>
    `;
    return;
  }

  const { base, unit, name } = yieldData[crop];
  const totalYield = (base * area * soil * irrigation).toFixed(2);
  const baseYield = (base * area).toFixed(2);
  const soilBonus = ((soil - 1) * 100).toFixed(0);
  const irrigBonus = ((irrigation - 1) * 100).toFixed(0);

  document.getElementById('calcResult').innerHTML = `
    <div class="result-content">
      <h3>Estimated Yield — ${name}</h3>
      <div class="result-num">${totalYield}</div>
      <div class="result-unit">${unit} (total ${(totalYield).toFixed(1)} tonnes)</div>
      <div class="result-breakdown">
        <div><p>Base yield (${area} acres)</p><span>${baseYield} t</span></div>
        <div><p>Soil quality factor</p><span>×${soil}</span></div>
        <div><p>Irrigation factor</p><span>×${irrigation}</span></div>
        <div><p>Est. market value</p><span>₹${(totalYield * 2200).toLocaleString()}</span></div>
      </div>
    </div>
  `;
}

// ===== NEWSLETTER =====
function subscribeNewsletter() {
  const email = document.getElementById('emailInput').value.trim();
  const msg = document.getElementById('newsletterMsg');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    msg.style.color = '#ff9999';
    msg.textContent = '⚠️ Please enter a valid email address.';
    return;
  }
  msg.style.color = '';
  msg.textContent = '✅ Thank you for subscribing! Your first newsletter arrives Monday.';
  document.getElementById('emailInput').value = '';
}

document.getElementById('emailInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') subscribeNewsletter();
});

// ===== CONTACT FORM =====
function submitForm(e) {
  e.preventDefault();
  const name = document.getElementById('fname').value.trim();
  const email = document.getElementById('femail').value.trim();
  const msg = document.getElementById('formMsg');

  if (name && email) {
    msg.textContent = `✅ Thanks, ${name}! We'll get back to you within 24 hours.`;
    e.target.reset();
  }
}

// ===== SCROLL ANIMATIONS =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animate-in');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.service-card, .product-card, .blog-card, .month-card').forEach(el => {
  observer.observe(el);
});
