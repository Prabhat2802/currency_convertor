let chartInstance = null;

function makeSeededRandom(seed) {
  let s = Math.abs(seed) || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function generateTrendData(from, to, currentRate) {
  const seed = (from + to).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const rand = makeSeededRandom(seed);
  const data = [];
  let v = currentRate * (0.93 + rand() * 0.14);
  for (let i = 0; i < 29; i++) {
    v = Math.max(v + (rand() - 0.5) * currentRate * 0.015, 0.0001);
    data.push(parseFloat(v.toFixed(5)));
  }
  data.push(parseFloat(currentRate.toFixed(5)));
  return data;
}

function buildDateLabels() {
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 29 + i);
    return d.toLocaleDateString("en-US", { month:"short", day:"numeric" });
  });
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function renderTrendChart(from, to, currentRate) {
  const canvas = document.getElementById("trendChart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

  const data      = generateTrendData(from, to, currentRate);
  const labels    = buildDateLabels();
  const changePct = ((data[29] - data[0]) / data[0] * 100).toFixed(2);
  const isUp      = parseFloat(changePct) >= 0;

  const pill = document.getElementById("trendPill");
  pill.textContent = `${isUp ? "▲" : "▼"} ${Math.abs(changePct)}%`;
  pill.className   = "trend-pill " + (isUp ? "trend-up" : "trend-down");

  document.getElementById("s-change").textContent  = `${isUp ? "+" : ""}${changePct}%`;
  document.getElementById("s-change").style.color  = isUp ? cssVar("--success") : cssVar("--danger");
  document.getElementById("chartTitle").textContent = `${from} / ${to}`;

  const lineColor = isUp ? cssVar("--success") : cssVar("--danger");
  const fillColor = isUp ? "rgba(34,217,138,0.07)" : "rgba(255,95,95,0.07)";

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        data, borderColor: lineColor, backgroundColor: fillColor,
        borderWidth: 2, fill: true, tension: 0.4,
        pointRadius: 0, pointHoverRadius: 5,
        pointHoverBackgroundColor: lineColor,
        pointHoverBorderColor: "#fff", pointHoverBorderWidth: 2,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 600, easing: "easeOutQuart" },
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cssVar("--bg-card"),
          borderColor: cssVar("--accent-border"),
          borderWidth: 1,
          titleColor: cssVar("--text-3"),
          bodyColor: cssVar("--text-1"),
          padding: 10,
          callbacks: { label: ctx => ` ${ctx.parsed.y.toFixed(4)} ${to}` },
        },
      },
      scales: {
        x: {
          display: true,
          ticks: { color: cssVar("--text-3"), font: { size:10 }, maxTicksLimit:6, maxRotation:0 },
          grid: { display: false }, border: { display: false },
        },
        y: {
          display: true, position: "right",
          ticks: { color: cssVar("--text-3"), font: { size:10 }, maxTicksLimit:4, callback: v => v.toFixed(3) },
          grid: { color: cssVar("--border") }, border: { display: false },
        },
      },
    },
  });
}