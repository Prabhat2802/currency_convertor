const API_BASE_URL   = "https://api.exchangerate-api.com/v4/latest";
const CACHE_DURATION = 5 * 60 * 1000;
const ratesCache     = {};

function isCacheValid(base) {
  if (!ratesCache[base]) return false;
  return Date.now() - ratesCache[base].fetchedAt < CACHE_DURATION;
}

async function fetchRates(base) {
  if (isCacheValid(base)) return ratesCache[base].rates;
  const res = await fetch(`${API_BASE_URL}/${base}`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  if (!data.rates) throw new Error("Invalid API response.");
  ratesCache[base] = { rates: data.rates, fetchedAt: Date.now() };
  return data.rates;
}

async function convertCurrency(amount, from, to) {
  const rates = await fetchRates(from);
  const rate  = rates[to];
  if (!rate) throw new Error(`Rate unavailable for ${to}.`);
  return { result: amount * rate, rate };
}

async function getTopRates(base) {
  const rates = await fetchRates(base);
  return TOP_CURRENCIES
    .filter(c => c !== base && rates[c])
    .map(c => ({ code: c, name: CURRENCIES[c] || c, rate: rates[c] }));
}