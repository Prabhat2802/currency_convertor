console.log("APP STARTED 🚀");
const amountInput  = document.getElementById("amount");
const fromSelect   = document.getElementById("fromCur");
const toSelect     = document.getElementById("toCur");
const swapBtn      = document.getElementById("swapBtn");
const copyBtn      = document.getElementById("copyBtn");
const refreshBtn   = document.getElementById("refreshBtn");
const resultAmount = document.getElementById("resultAmount");
const resultRate   = document.getElementById("resultRate");
const resultLoad   = document.getElementById("resultLoading");
const resultCont   = document.getElementById("resultContent");
const lastUpdated  = document.getElementById("lastUpdated");
const errorBox     = document.getElementById("errorBox");
const errorText    = document.getElementById("errorText");
const ratesGrid    = document.getElementById("ratesGrid");
const baseLabel    = document.getElementById("baseLabel");
const toast        = document.getElementById("toast");
const themeToggle  = document.getElementById("themeToggle");
const themeIcon    = document.getElementById("themeIcon");
const fromFlag     = document.getElementById("fromFlag");
const toFlag       = document.getElementById("toFlag");
const quickPills   = document.querySelectorAll(".pill");

let isDark = true;

themeToggle.addEventListener("click", () => {
  isDark = !isDark;
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  themeIcon.textContent = isDark ? "🌙" : "☀️";
});

function populateDropdowns() {
  Object.entries(CURRENCIES).forEach(([code, name]) => {
    const label = `${getFlag(code)} ${code} — ${name}`;
    fromSelect.add(new Option(label, code));
    toSelect.add(new Option(label, code));
  });
  fromSelect.value = "USD";
  toSelect.value   = "INR";
  updateFlags();
}

function updateFlags() {
  fromFlag.textContent = getFlag(fromSelect.value);
  toFlag.textContent   = getFlag(toSelect.value);
}

function showError(msg) { errorText.textContent = msg; errorBox.classList.remove("hidden"); }
function hideError()    { errorBox.classList.add("hidden"); }

function setLoading(on) {
  if (on) { resultLoad.classList.remove("hidden"); resultCont.style.opacity = "0.3"; }
  else    { resultLoad.classList.add("hidden");    resultCont.style.opacity = "1"; }
}

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderRatesGrid(base, rates) {
  baseLabel.textContent = base;
  ratesGrid.innerHTML = rates.map(({ code, name, rate }) => `
    <div class="rate-item" data-code="${code}">
      <div class="rate-flag">${getFlag(code)}</div>
      <div class="rate-code">${code}</div>
      <div class="rate-value">${rate >= 1000 ? rate.toFixed(1) : rate.toFixed(4)}</div>
      <div class="rate-name">${name}</div>
    </div>`).join("");

  ratesGrid.querySelectorAll(".rate-item").forEach(item => {
    item.addEventListener("click", () => {
      toSelect.value = item.dataset.code;
      updateFlags();
      runConversion();
    });
  });
}

function updateStats(from, to, rate) {
  document.getElementById("s-from").textContent     = from;
  document.getElementById("s-rate").textContent     = rate >= 100 ? rate.toFixed(2) : rate.toFixed(4);
  document.getElementById("s-to").textContent       = to;
  document.getElementById("s-inverse").textContent  = (1 / rate).toFixed(4);
  document.getElementById("s-inv-unit").textContent = from;
}

async function runConversion() {
  const amount = parseFloat(amountInput.value) || 0;
  const from   = fromSelect.value;
  const to     = toSelect.value;

  hideError();
  setLoading(true);

  if (from === to) {
    resultAmount.textContent = `${amount.toLocaleString()} ${from} = ${amount.toLocaleString()} ${to}`;
    resultRate.textContent   = `1 ${from} = 1 ${to}`;
    setLoading(false);
    return;
  }

  try {
    const { result, rate } = await convertCurrency(amount, from, to);

    resultAmount.textContent = `${amount.toLocaleString("en-US")} ${from} = ${result.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${to}`;
    resultRate.textContent   = `1 ${from} = ${rate.toFixed(4)} ${to} · 1 ${to} = ${(1/rate).toFixed(4)} ${from}`;
    lastUpdated.textContent  = `Updated at ${new Date().toLocaleTimeString()}`;

    updateStats(from, to, rate);
    renderTrendChart(from, to, rate);

    const topRates = await getTopRates(from);
    renderRatesGrid(from, topRates);

  } catch (err) {
    showError(err.message || "Could not fetch rates. Open with Live Server, not file://");
    lastUpdated.textContent = "Failed to update.";
  } finally {
    setLoading(false);
  }
}

swapBtn.addEventListener("click", () => {
  [fromSelect.value, toSelect.value] = [toSelect.value, fromSelect.value];
  updateFlags();
  runConversion();
});

fromSelect.addEventListener("change", () => { updateFlags(); runConversion(); });
toSelect.addEventListener("change",   () => { updateFlags(); runConversion(); });

let debounceTimer;
amountInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(runConversion, 400);
});

copyBtn.addEventListener("click", () => {
  const txt = resultAmount.textContent;
  if (txt === "—") return;
  navigator.clipboard.writeText(txt)
    .then(() => showToast("✅ Copied!"))
    .catch(() => showToast("❌ Copy failed"));
});

refreshBtn.addEventListener("click", () => {
  delete ratesCache[fromSelect.value];
  showToast("🔄 Refreshing…");
  runConversion();
});

quickPills.forEach(pill => {
  pill.addEventListener("click", () => {
    quickPills.forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    fromSelect.value = pill.dataset.from;
    toSelect.value   = pill.dataset.to;
    updateFlags();
    runConversion();
  });
});

document.addEventListener("keydown", e => {
  if (e.key === "s" && !["INPUT","SELECT"].includes(document.activeElement.tagName)) {
    swapBtn.click();
  }
});

populateDropdowns();
runConversion();