import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend
} from "recharts";
import type {
  ElectricityPriceInfo,
  CalculationResult
} from "./types";
import AstrologyForm from "./planet";

// ---------- Helper functions ----------
function formatCurrency(value: number | null, currency: string = "INR") {
  if (value == null || isNaN(value)) return "-";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0
  }).format(value);
}

function formatNumber(value: number | null, fractionDigits = 1) {
  if (value == null || isNaN(value)) return "-";
  return value.toFixed(fractionDigits);
}

// ---------- Main Component ----------
export default function App() {
  const [basePrice, setBasePrice] = useState<number | null>(null);
  const [annualRate, setAnnualRate] = useState<number | null>(null);
  const [currency, setCurrency] = useState<string>("INR");

  const [unitsPerMonth, setUnitsPerMonth] = useState<number>(400);
  const [panelKW, setPanelKW] = useState<number>(3);

  const [loadingPrice, setLoadingPrice] = useState<boolean>(true);
  const [loadingCalc, setLoadingCalc] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<CalculationResult | null>(null);

  // Load electricity price from backend
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        setLoadingPrice(true);
        const res = await axios.get<ElectricityPriceInfo>("/api/electricity/price");
        setBasePrice(res.data.pricePerUnit);
        setAnnualRate(res.data.annualIncreaseRate);
        setCurrency(res.data.currency || "INR");
      } catch (err) {
        console.error(err);
        setError("Failed to load electricity price.");
      } finally {
        setLoadingPrice(false);
      }
    };
    fetchPrice();
  }, []);

  // Calculate comparison
  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!unitsPerMonth || unitsPerMonth <= 0) {
      setError("Please enter valid monthly consumption.");
      return;
    }
    if (!panelKW || panelKW <= 0) {
      setError("Please enter valid solar panel size.");
      return;
    }

    try {
      setLoadingCalc(true);

      const res = await axios.post<CalculationResult>("/api/calculate", {
        unitsPerMonth,
        panelKW
      });

      setResult(res.data);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || "Calculation error."
      );
    } finally {
      setLoadingCalc(false);
    }
  };

  const chartData =
    result?.projection?.map((p) => ({
      month: p.label,
      "Grid only": Math.round(p.gridOnlyCost),
      "With solar": Math.round(p.withSolarCost),
      Savings: Math.round(p.savings)
    })) || [];

  const paybackText =
    result?.solar?.paybackYears != null
      ? `${formatNumber(result.solar.paybackYears, 1)} years`
      : "Not available";

  return (
    <div className="app-shell">
      <AstrologyForm></AstrologyForm>
      {/* HEADER */}
      <header className="app-header">
        <div>
          <div className="app-title">SolarPayback Studio</div>
          <div className="app-subtitle">
            Compare your monthly electricity bill vs. rooftop solar.
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="app-main">
        <section className="card">
          <div className="card-header">
            <div className="card-title">Your Home Profile</div>
            <div className="card-tag">Input · Live Estimate</div>
          </div>

          {error && (
            <div
              style={{
                background: "rgba(239,68,68,0.12)",
                border: "1px solid rgba(248,113,113,0.6)",
                borderRadius: 12,
                padding: "8px 10px",
                fontSize: 12,
                marginBottom: 12
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleCalculate}>
            <div className="form-row">
              <label>Monthly electricity usage (kWh)</label>
              <small>Average homes: 150–600 units</small>
              <input
                type="number"
                value={unitsPerMonth}
                onChange={(e) => setUnitsPerMonth(Number(e.target.value))}
                min={1}
              />
            </div>

            <div className="form-row">
              <label>Solar system size (kW)</label>
              <small>Typical residential solar: 2–5 kW</small>
              <input
                type="number"
                value={panelKW}
                onChange={(e) => setPanelKW(Number(e.target.value))}
                min={0.5}
                step={0.5}
              />
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={loadingCalc || loadingPrice}
              >
                {loadingCalc ? "Calculating…" : "Calculate Savings"}
              </button>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => setResult(null)}
              >
                Reset View
              </button>
            </div>
          </form>

          {/* Quick Stats */}
          <div style={{ marginTop: 14, borderTop: "1px dashed rgba(148,163,184,0.5)", paddingTop: 10 }}>
            <div className="grid-2">
              <div className="metric">
                <div className="metric-label">Grid Tariff</div>
                <div className="metric-value">
                  {loadingPrice
                    ? "Loading…"
                    : `${formatCurrency(basePrice ?? 0, currency)}/unit`}
                </div>
              </div>

              <div className="metric">
                <div className="metric-label">Solar Coverage</div>
                <div className="metric-value">
                  {result
                    ? `${result.solar.coveragePercentage.toFixed(0)}%`
                    : "Run a scenario"}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div className="card-title">3-Year Cost Outlook</div>
            <div className="card-tag">Comparison · Projection</div>
          </div>

          {!result && (
            <p style={{ fontSize: 14, opacity: 0.8 }}>
              Enter your details to calculate full comparison.
            </p>
          )}

          {result && (
            <>
              {/* TOP SUMMARY */}
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <div className="metric">
                  <div className="metric-label">This Month (Grid Only)</div>
                  <div className="metric-value">
                    {formatCurrency(result.gridOnly.monthlyBill, currency)}
                  </div>
                </div>

                <div className="metric">
                  <div className="metric-label">This Month (With Solar)</div>
                  <div className="metric-value highlight">
                    {formatCurrency(result.solar.monthlyBillWithSolar, currency)}
                  </div>
                </div>
              </div>

              {/* 3 YEAR */}
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <div className="metric">
                  <div className="metric-label">3-Year Grid Cost</div>
                  <div className="metric-value">
                    {formatCurrency(result.gridOnly.threeYearBill, currency)}
                  </div>
                </div>

                <div className="metric">
                  <div className="metric-label">3-Year With Solar</div>
                  <div className="metric-value highlight">
                    {formatCurrency(
                      result.solar.threeYearBillWithSolar,
                      currency
                    )}
                  </div>
                </div>
              </div>

              {/* PAYBACK */}
              <div className="grid-2" style={{ marginBottom: 12 }}>
                <div className="metric">
                  <div className="metric-label">Solar System Cost</div>
                  <div className="metric-value">
                    {formatCurrency(
                      result.solar.solarInstallationCost,
                      currency
                    )}
                  </div>
                </div>

                <div className="metric">
                  <div className="metric-label">Payback Period</div>
                  <div className="metric-value">{paybackText}</div>
                </div>
              </div>

              {/* CHART */}
              <div
                style={{
                  background: "rgba(15,23,42,0.8)",
                  borderRadius: 14,
                  height: 250,
                  padding: 10
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="month" fontSize={10} />
                    <YAxis
                      tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                      fontSize={10}
                    />
                    <Tooltip formatter={(value) => formatCurrency(Number(value), currency)} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="Grid only"
                      stroke="#f97373"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="With solar"
                      stroke="#22c55e"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="Savings"
                      stroke="#38bdf8"
                      strokeWidth={1.7}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

            </>
          )}
        </section>

        <section className="card" style={{ marginTop: 20 }}>
          <div className="card-header">
            <div className="card-title" style={{ fontSize: 16 }}>Solar Panel Sizing Guide</div>
            <div className="card-tag">Choose the right kW system</div>
          </div>

          <ul className="info-list">
            <li>
              <strong>✔ How much electricity does 1 kW solar generate?</strong><br />
              <span className="highlight">1 kW = 4 to 5 units per day</span> (average).  
              That is around <span className="highlight">120–150 units per month</span>.
            </li>

            <li>
              <strong>✔ How to calculate recommended system size:</strong><br />
              Formula: <span className="highlight">Required kW = Your Monthly Units ÷ 120</span>  
              Example: If you use 450 units/month → 450 ÷ 120 ≈ <strong>3.75 kW</strong>.
            </li>

            <li>
              <strong>✔ Rooftop space required:</strong><br />
              1 kW typically needs <span className="highlight">80–100 sq ft</span> of shade-free roof area.  
              Example: A 3 kW system requires around <strong>250–300 sq ft</strong>.
            </li>

            <li>
              <strong>✔ Typical solar system costs (India):</strong><br />
              • 1 kW → ₹50,000 – ₹60,000<br />
              • 2 kW → ₹1 – 1.2 lakh<br />
              • 3 kW → ₹1.6 – 1.8 lakh<br />
              • 5 kW → ₹2.5 – 3 lakh<br />
              Cost varies by brand & inverter type.
            </li>

            <li>
              <strong>✔ Types of solar systems:</strong><br />
              • <strong>Grid-tied</strong> (no battery) – cheapest, best ROI.<br />
              • <strong>Hybrid</strong> – battery + grid, ideal for backup.<br />
              • <strong>Off-grid</strong> – only battery, expensive & not recommended for homes.
            </li>

            <li>
              <strong>✔ Panel types:</strong><br />
              • <strong>Mono PERC</strong> → Best efficiency (19–21%), preferred.<br />
              • <strong>Polycrystalline</strong> → Cheaper but lower efficiency.
            </li>

            <li>
              <strong>✔ Net Metering:</strong><br />
              With net-metering, excess solar energy is exported to the grid and reduces your electricity bill.
            </li>

            <li>
              <strong>✔ Government Subsidy (India):</strong><br />
              • 1–3 kW: <span className="highlight">40% subsidy</span><br />
              • 4–10 kW: <span className="highlight">20% subsidy</span><br />
              • Higher systems: subsidy only valid up to 10 kW
            </li>

            <li>
              <strong>✔ Battery or no battery?</strong><br />
              • If your area has <strong>stable electricity</strong> → No battery needed.<br />
              • If you have <strong>frequent power cuts</strong> → Hybrid/Backup battery recommended.
            </li>
          </ul>

          <div className="footer-note" style={{ marginTop: 15 }}>
            This guide helps you understand which solar capacity best fits your electricity usage, roof size, and budget.
          </div>
        </section>
      </main>

      <div className="footer-note">
        This tool provides approximate calculations. Always verify with your electricity provider.
      </div>
    </div>
  );
}

