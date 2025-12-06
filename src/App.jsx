import { useEffect, useState } from "react";
import "./App.css";

const EMPTY_DAY = {
  sleep: 7,
  caffeine: 200,
  hydration: 60,
  stress: 3,
  clarity: 70,
};

function calculateClarity({ sleep, caffeine, hydration, stress }) {
  // Basic scoring logic, you can tweak later
  let score = 0;

  // Sleep: ideal range around 7–8 hours
  if (sleep >= 7 && sleep <= 9) score += 35;
  else if (sleep >= 5 && sleep < 7) score += 20;
  else if (sleep > 9) score += 15;
  else score += 5;

  // Caffeine: moderate is better
  if (caffeine >= 0 && caffeine <= 200) score += 25;
  else if (caffeine <= 400) score += 15;
  else score += 5;

  // Hydration: percentage out of 100
  if (hydration >= 70) score += 25;
  else if (hydration >= 40) score += 15;
  else score += 5;

  // Stress: 1 is low, 5 is high
  if (stress === 1) score += 25;
  else if (stress === 2) score += 20;
  else if (stress === 3) score += 15;
  else if (stress === 4) score += 10;
  else score += 5;

  // Normalize to 0–100 range, clamp
  return Math.max(0, Math.min(100, Math.round(score)));
}

function getTodayKey() {
  const today = new Date();
  return today.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function loadHistory() {
  const stored = localStorage.getItem("clarityHistory");
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function saveHistory(history) {
  localStorage.setItem("clarityHistory", JSON.stringify(history));
}

function App() {
  const [formData, setFormData] = useState({
    sleep: 7,
    caffeine: 200,
    hydration: 60,
    stress: 3,
  });

  const [todayClarity, setTodayClarity] = useState(70);
  const [history, setHistory] = useState([]);
  const [insightMessage, setInsightMessage] = useState("");

  useEffect(() => {
    const historyData = loadHistory();
    setHistory(historyData);

    const todayKey = getTodayKey();
    const todayEntry = historyData.find((day) => day.date === todayKey);

    if (todayEntry) {
      setFormData({
        sleep: todayEntry.sleep,
        caffeine: todayEntry.caffeine,
        hydration: todayEntry.hydration,
        stress: todayEntry.stress,
      });
      setTodayClarity(todayEntry.clarity);
    }
  }, []);

  useEffect(() => {
    const clarity = calculateClarity(formData);
    setTodayClarity(clarity);
  }, [formData]);

  useEffect(() => {
    if (history.length === 0) {
      setInsightMessage(
        "Start logging a few days in a row to see patterns in your clarity."
      );
      return;
    }

    const lastSeven = history.slice(-7);
    const avgSleep =
      lastSeven.reduce((sum, day) => sum + day.sleep, 0) / lastSeven.length;
    const avgCaffeine =
      lastSeven.reduce((sum, day) => sum + day.caffeine, 0) / lastSeven.length;
    const avgHydration =
      lastSeven.reduce((sum, day) => sum + day.hydration, 0) /
      lastSeven.length;
    const avgStress =
      lastSeven.reduce((sum, day) => sum + day.stress, 0) / lastSeven.length;
    const avgClarity =
      lastSeven.reduce((sum, day) => sum + day.clarity, 0) / lastSeven.length;

    let msg = `Your average clarity score over the last week is ${Math.round(
      avgClarity
    )}. `;

    if (avgSleep < 6) {
      msg += "Low sleep seems to be pulling your clarity down. ";
    } else if (avgSleep >= 7.5) {
      msg += "Your sleep looks solid and likely helps your clarity. ";
    }

    if (avgCaffeine > 350) {
      msg += "Caffeine intake is on the higher side, which might be hurting clarity. ";
    } else if (avgCaffeine > 0 && avgCaffeine <= 250) {
      msg += "Your caffeine seems moderate and might be helping focus. ";
    }

    if (avgHydration < 50) {
      msg += "Hydration looks low and could be a hidden factor. ";
    } else if (avgHydration >= 70) {
      msg += "Hydration looks good and may be supporting your energy. ";
    }

    if (avgStress >= 4) {
      msg += "Stress levels have been high, which often drains mental energy. ";
    } else if (avgStress <= 2) {
      msg += "Stress looks fairly low overall, which is a good sign. ";
    }

    setInsightMessage(msg.trim());
  }, [history]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "sleep" || name === "hydration" || name === "stress"
        ? Number(value)
        : Number(value),
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const clarity = calculateClarity(formData);
    const todayKey = getTodayKey();

    const updatedHistory = (() => {
      const existing = [...history];
      const index = existing.findIndex((day) => day.date === todayKey);

      if (index !== -1) {
        existing[index] = {
          ...existing[index],
          ...formData,
          clarity,
        };
        return existing;
      }

      return [
        ...existing,
        {
          date: todayKey,
          ...formData,
          clarity,
        },
      ];
    })();

    setHistory(updatedHistory);
    saveHistory(updatedHistory);
  }

  const lastSeven = history.slice(-7);

  function getClarityColor(score) {
    if (score >= 80) return "var(--clarity-high)";
    if (score >= 60) return "var(--clarity-medium)";
    if (score >= 40) return "var(--clarity-low)";
    return "var(--clarity-very-low)";
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>ClarityBoard</h1>
        <p>Track your daily energy and mental clarity patterns.</p>
      </header>

      <main className="app-main">
        <section className="card">
          <h2>Daily Input</h2>
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Sleep hours
              <input
                type="number"
                name="sleep"
                min="0"
                max="14"
                step="0.5"
                value={formData.sleep}
                onChange={handleChange}
              />
            </label>

            <label>
              Caffeine in milligrams
              <input
                type="number"
                name="caffeine"
                min="0"
                max="800"
                step="50"
                value={formData.caffeine}
                onChange={handleChange}
              />
            </label>

            <label>
              Hydration percent
              <input
                type="number"
                name="hydration"
                min="0"
                max="100"
                step="5"
                value={formData.hydration}
                onChange={handleChange}
              />
            </label>

            <label>
              Stress level from 1 to 5
              <input
                type="number"
                name="stress"
                min="1"
                max="5"
                step="1"
                value={formData.stress}
                onChange={handleChange}
              />
            </label>

            <button type="submit" className="primary-button">
              Save today
            </button>
          </form>
        </section>

        <section className="card">
          <h2>Today clarity score</h2>
          <div
            className="clarity-score"
            style={{ backgroundColor: getClarityColor(todayClarity) }}
          >
            <span className="clarity-number">{todayClarity}</span>
            <span className="clarity-label">out of 100</span>
          </div>
          <p className="clarity-note">
            This score is based on your sleep, caffeine, hydration, and stress today.
          </p>
        </section>

        <section className="card">
          <h2>Weekly trends</h2>
          {lastSeven.length === 0 ? (
            <p>
              You do not have enough history yet. Log a few days to see your weekly clarity pattern.
            </p>
          ) : (
            <div className="trend-grid">
              {lastSeven.map((day) => (
                <div key={day.date} className="trend-item">
                  <div className="trend-date">{day.date}</div>
                  <div
                    className="trend-bar"
                    style={{
                      height: `${day.clarity}%`,
                      backgroundColor: getClarityColor(day.clarity),
                    }}
                  />
                  <div className="trend-score">{day.clarity}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2>Insights and tips</h2>
          <p>{insightMessage}</p>
          <p className="small-note">
            These insights are based on a simple view of your last seven days and are meant
            to help you experiment and learn what supports your best days.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
