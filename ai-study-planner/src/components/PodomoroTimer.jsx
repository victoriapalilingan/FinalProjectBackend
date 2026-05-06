import { useEffect, useState } from "react";

export default function PomodoroTimer() {
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const timeSettings = {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  useEffect(() => {
    let timer;

    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    }

    if (secondsLeft === 0) {
      setIsRunning(false);
      alert(
        mode === "focus"
          ? "Waktu belajar selesai! Istirahat dulu ☕"
          : "Istirahat selesai! Yuk belajar lagi 📚",
      );
    }

    return () => clearInterval(timer);
  }, [isRunning, secondsLeft, mode]);

  const changeMode = (newMode) => {
    setMode(newMode);
    setSecondsLeft(timeSettings[newMode]);
    setIsRunning(false);
  };

  const resetTimer = () => {
    setSecondsLeft(timeSettings[mode]);
    setIsRunning(false);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <div className="pomodoro-card">
      <div className="pomodoro-header">
        <div>
          <h3>Pomodoro Focus</h3>
          <p>Kelola waktu belajar dengan sesi fokus</p>
        </div>
        <span>⏱️</span>
      </div>

      <div className="pomodoro-tabs">
        <button
          className={mode === "focus" ? "active" : ""}
          onClick={() => changeMode("focus")}
        >
          Focus
        </button>

        <button
          className={mode === "shortBreak" ? "active" : ""}
          onClick={() => changeMode("shortBreak")}
        >
          Short Break
        </button>

        <button
          className={mode === "longBreak" ? "active" : ""}
          onClick={() => changeMode("longBreak")}
        >
          Long Break
        </button>
      </div>

      <div className="pomodoro-time">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </div>

      <div className="pomodoro-actions">
        <button onClick={() => setIsRunning(!isRunning)}>
          {isRunning ? "Pause" : "Start"}
        </button>

        <button onClick={resetTimer} className="reset-btn">
          Reset
        </button>
      </div>
    </div>
  );
}
