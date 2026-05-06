import { useMemo, useState } from "react";

export default function Heatmap({ data = [] }) {
  const [tooltip, setTooltip] = useState(null);

  const days = useMemo(() => {
    const arr = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const found = data.find((item) => item.date === dateStr);
      arr.push({ date: dateStr, value: found ? found.value : 0 });
    }
    return arr;
  }, [data]);

  const getColor = (value) => {
    if (value === 0) return "#e2e8f0";
    if (value === 1) return "#c7f5f1";
    if (value <= 3) return "#5eead4";
    return "#0dbfaa";
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="heatmap-container" style={{ position: "relative" }}>
      <h3 className="heatmap-title">🔥 Study Activity</h3>

      <div className="heatmap-grid">
        {days.map((d, i) => (
          <div
            key={i}
            style={{ position: "relative", display: "inline-block" }}
            onMouseEnter={() => setTooltip(i)}
            onMouseLeave={() => setTooltip(null)}
          >
            <div
              className="heatmap-cell"
              style={{ background: getColor(d.value), cursor: "pointer" }}
            />

            {/* Tooltip muncul tepat di atas kotak */}
            {tooltip === i && (
              <div
                style={{
                  position: "absolute",
                  bottom: "110%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: "#1e293b",
                  color: "#fff",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  fontSize: "11px",
                  whiteSpace: "nowrap",
                  zIndex: 9999,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  pointerEvents: "none",
                }}
              >
                📅 {formatDate(d.date)}
                <br />✅ {d.value} task selesai
                {/* Segitiga bawah tooltip */}
                <div
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    borderWidth: "5px",
                    borderStyle: "solid",
                    borderColor: "#1e293b transparent transparent transparent",
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="heatmap-legend">
        <span>Kosong</span>
        <div className="legend-box empty"></div>
        <div className="legend-box light"></div>
        <div className="legend-box active"></div>
        <div className="legend-box productive"></div>
        <span>Produktif</span>
      </div>
    </div>
  );
}
