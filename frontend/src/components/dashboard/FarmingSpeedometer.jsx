import React, { useMemo } from "react";
import { CheckIcon, CalendarIcon, ClockIcon } from "../common/Icons";

/**
 * FarmingSpeedometer
 * Premium agricultural dashboard speedometer gauge for task completion progress.
 *
 * Continuous gradient from 0% to 100%:
 * - 0%   — Green:        #16A34A
 * - 25%  — Yellow-green: #84CC16
 * - 50%  — Yellow:       #FACC15
 * - 75%  — Orange:       #FB923C
 * - 100% — Orange-yellow:#F59E0B
 */
export default function FarmingSpeedometer({
  journey,
  percentage,
  completedCount,
  totalCount,
  language = "en",
  className = ""
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";

  // Derive counts and percentage from props or active journey data
  const total = totalCount !== undefined ? totalCount : journey?.total_tasks_count || 0;
  const completed = completedCount !== undefined ? completedCount : journey?.completed_tasks_count || 0;
  const pending = Math.max(0, total - completed);

  const rawPct = percentage !== undefined
    ? percentage
    : journey?.task_progress_percentage !== undefined
    ? journey.task_progress_percentage
    : total > 0
    ? Math.round((completed / total) * 100)
    : 0;

  const pct = Math.max(0, Math.min(100, Number(rawPct) || 0));

  // Speedometer SVG Geometry
  // Semicircular arc from left (0%) to right (100%)
  const cx = 160;
  const cy = 150;
  const r = 105;
  const strokeWidth = 18;

  // Arc path: M (cx-r) cy A r r 0 0 1 (cx+r) cy
  // Starts at (55, 150), ends at (265, 150)
  const arcPath = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const totalArcLength = Math.PI * r; // ~329.867

  // Stroke Dash calculations
  // strokeDashoffset: at 0% = totalArcLength (hidden); at 100% = 0 (full)
  const strokeDashoffset = totalArcLength * (1 - pct / 100);

  // Needle Rotation:
  // 0% -> -90deg (horizontal left)
  // 50% -> 0deg (straight up)
  // 100% -> +90deg (horizontal right)
  const needleRotation = -90 + (pct / 100) * 180;

  // Gauge Tick Marks at 0%, 20%, 40%, 60%, 80%, 100%
  const ticks = [0, 20, 40, 60, 80, 100];
  const tickGeometry = useMemo(() => {
    const rIn = 118;
    const rOut = 126;
    const rLbl = 140;

    return ticks.map((val) => {
      // Angle in radians from horizontal left (180deg) to right (0deg)
      const rad = ((100 - val) / 100) * Math.PI;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);

      return {
        val,
        x1: cx + rIn * cos,
        y1: cy - rIn * sin,
        x2: cx + rOut * cos,
        y2: cy - rOut * sin,
        xLbl: cx + rLbl * cos,
        yLbl: cy - rLbl * sin + 1
      };
    });
  }, [cx, cy]);

  // Stage Pipeline Data (6 standard farming stages matching reference image)
  const stages = useMemo(() => {
    const stageDefs = [
      {
        id: "land_prep",
        key: "land_prep",
        title: isMr ? "जमीन मशागत" : isHi ? "भूमि तैयारी" : "Land Prep",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19h16M4 15l4-8h8l4 8M9 15v4M15 15v4" />
          </svg>
        ),
        targetPct: 15
      },
      {
        id: "seed_prep",
        key: "seed_prep",
        title: isMr ? "बियाणे प्रक्रिया" : isHi ? "बीज तैयारी" : "Seed Prep",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18M12 3a9 9 0 0 1 9 9c0 4.97-4.03 9-9 9M12 3a9 9 0 0 0-9 9c0 4.97 4.03 9 9 9" />
          </svg>
        ),
        targetPct: 30
      },
      {
        id: "sowing",
        key: "sowing",
        title: isMr ? "पेरणी" : isHi ? "बुवाई" : "Sowing",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 11l-5-5-5 5M12 6v12M5 19h14" />
          </svg>
        ),
        targetPct: 45
      },
      {
        id: "growth",
        key: "vegetative",
        title: isMr ? "पीक वाढ" : isHi ? "फसल वृद्धि" : "Crop Growth",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22v-9M12 13a5 5 0 0 0-5-5c-3 0-4 3-4 3s2.5 3 5 3a5 5 0 0 0 4-1zM12 10a5 5 0 0 1 5-5c3 0 4 3 4 3s-2.5 3-5 3a5 5 0 0 1-4-1z" />
          </svg>
        ),
        targetPct: 65
      },
      {
        id: "nutrition",
        key: "flowering",
        title: isMr ? "पोषण प्रबंधन" : isHi ? "पोषण प्रबंधन" : "Nutrition",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        ),
        targetPct: 85
      },
      {
        id: "harvest",
        key: "harvest",
        title: isMr ? "काढणी" : isHi ? "कटाई" : "Harvest",
        icon: (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 22l10-10M12 2a5 5 0 0 0 5 5 5 5 0 0 0 5-5M17 12a5 5 0 0 0 5 5 5 5 0 0 0-5 5" />
          </svg>
        ),
        targetPct: 100
      }
    ];

    // Evaluate state based on tasks or progress percentage
    const tasks = journey?.tasks || [];
    let foundActive = false;

    return stageDefs.map((st, idx) => {
      let status = "upcoming";

      if (tasks.length > 0) {
        // Evaluate from actual tasks matching this stage
        const matchingTasks = tasks.filter((t) => {
          const tStage = (t.stage || "").toLowerCase();
          const tKey = (t.task_key || "").toLowerCase();
          if (idx === 0) return tStage.includes("land") || tKey.includes("furrow") || tKey.includes("plough");
          if (idx === 1) return tStage.includes("seed") || tStage.includes("treatment") || tKey.includes("treatment");
          if (idx === 2) return tStage.includes("sow") || tStage.includes("plant") || tKey.includes("basal");
          if (idx === 3) return tStage.includes("vegetative") || tStage.includes("weed") || tStage.includes("growth");
          if (idx === 4) return tStage.includes("flower") || tStage.includes("reproductive") || tStage.includes("pod") || tStage.includes("grain");
          if (idx === 5) return tStage.includes("harvest") || tStage.includes("maturity");
          return false;
        });

        if (matchingTasks.length > 0) {
          const allDone = matchingTasks.every((t) => t.completed);
          const hasInProgress = matchingTasks.some((t) => !t.completed);

          if (allDone) {
            status = "completed";
          } else if (hasInProgress && !foundActive) {
            status = "active";
            foundActive = true;
          } else {
            status = "upcoming";
          }
        } else {
          // Fallback to progress threshold
          if (pct >= st.targetPct) {
            status = "completed";
          } else if (!foundActive) {
            status = "active";
            foundActive = true;
          } else {
            status = "upcoming";
          }
        }
      } else {
        // Fallback when tasks array is empty
        if (pct >= st.targetPct) {
          status = "completed";
        } else if (!foundActive && pct >= (stageDefs[idx - 1]?.targetPct || 0)) {
          status = "active";
          foundActive = true;
        } else {
          status = "upcoming";
        }
      }

      return {
        ...st,
        status
      };
    });
  }, [journey?.tasks, pct, isMr, isHi]);

  return (
    <div className={`farming-speedometer-card ${className}`} role="region" aria-label="Farming Task Progress Speedometer">
      {/* Card Header */}
      <div className="fsc-header">
        <div className="fsc-header-icon-wrap">
          <div className="fsc-header-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22v-9" />
              <path d="M12 13a5 5 0 0 0-5-5c-3 0-4 3-4 3s2.5 3 5 3a5 5 0 0 0 4-1z" />
              <path d="M12 10a5 5 0 0 1 5-5c3 0 4 3 4 3s-2.5 3-5 3a5 5 0 0 1-4-1z" />
            </svg>
          </div>
        </div>
        <div className="fsc-header-text">
          <h3 className="fsc-title">
            {isMr ? "कृषि कार्य प्रगती" : isHi ? "कृषि कार्य प्रगति" : "Farming Task Progress"}
          </h3>
          <p className="fsc-subtitle">
            {isMr
              ? "तुमच्या पीक व्यवस्थापनाची सद्यस्थिती"
              : isHi
              ? "आपके फसल प्रबंधन की वर्तमान स्थिति"
              : "Current status of your farm management"}
          </p>
        </div>
      </div>

      {/* Main Body: Speedometer Gauge (Left) + Task Stats & Artwork (Right) */}
      <div className="fsc-main-body">
        {/* Speedometer Gauge Column */}
        <div className="fsc-gauge-col">
          <div className="fsc-svg-wrapper">
            <svg
              viewBox="0 0 320 200"
              className="fsc-gauge-svg"
              aria-label={`Farming progress: ${pct}%`}
            >
              <defs>
                {/* Continuous 0% to 100% gradient:
                    0%   — Green:        #16A34A (offset: 0%)
                    25%  — Yellow-green: #84CC16 (offset: 14.6%)
                    50%  — Yellow:       #FACC15 (offset: 50.0%)
                    75%  — Orange:       #FB923C (offset: 85.4%)
                    100% — Orange-yellow:#F59E0B (offset: 100%)
                */}
                <linearGradient id="speedometerContinuousGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#16A34A" />
                  <stop offset="14.6%" stopColor="#84CC16" />
                  <stop offset="50%" stopColor="#FACC15" />
                  <stop offset="85.4%" stopColor="#FB923C" />
                  <stop offset="100%" stopColor="#F59E0B" />
                </linearGradient>

                {/* Subtle needle shadow */}
                <filter id="fscNeedleShadow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="1" dy="2" stdDeviation="2.5" floodColor="#064e3b" floodOpacity="0.25" />
                </filter>
              </defs>

              {/* Background Empty Semicircular Track */}
              <path
                d={arcPath}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                className="fsc-arc-bg"
              />

              {/* Dynamic Progress Arc filled with the continuous gradient */}
              <path
                d={arcPath}
                fill="none"
                stroke="url(#speedometerContinuousGradient)"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={totalArcLength}
                strokeDashoffset={strokeDashoffset}
                opacity={pct > 0 ? 1 : 0}
                className="fsc-arc-fill"
              />

              {/* Radial Ticks and Numerical Labels */}
              {tickGeometry.map(({ val, x1, y1, x2, y2, xLbl, yLbl }) => (
                <g key={val} className="fsc-tick-group">
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#94a3b8"
                    strokeWidth={val === 0 || val === 100 || val === 50 ? 2 : 1.5}
                    strokeLinecap="round"
                  />
                  <text
                    x={xLbl}
                    y={yLbl}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fsc-tick-label"
                  >
                    {val}%
                  </text>
                </g>
              ))}

              {/* Sleek Gauge Needle */}
              <g
                style={{
                  transform: `rotate(${needleRotation}deg)`,
                  transformOrigin: `${cx}px ${cy}px`,
                  transition: 'transform 0.8s cubic-bezier(0.34, 1.25, 0.64, 1)'
                }}
                className="fsc-needle-group"
              >
                {/* Tapered Needle Blade pointing straight up; base anchored at (cx, cy)=(160,150) */}
                <path
                  d="M 157 150 L 159.2 72 L 160 66 L 160.8 72 L 163 150 Z"
                  fill="#064e3b"
                  filter="url(#fscNeedleShadow)"
                  className="fsc-needle-blade"
                />

              </g>
            </svg>

            {/* Central Value Readout */}
            <div className="fsc-center-readout">
              <div className="fsc-center-badge">
                <span>{isMr ? "कामे पूर्ण" : isHi ? "कार्य पूर्ण" : "Tasks Done"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Task Stats & Agricultural Artwork Column (Right) */}
        <div className="fsc-stats-col">
          {/* Stat Pills Stack */}
          <div className="fsc-stat-pills">
            {/* 1. Completed Tasks Pill */}
            <div className="fsc-stat-pill done">
              <div className="fsc-stat-pill-icon done">
                <CheckIcon size={15} />
              </div>
              <div className="fsc-stat-pill-text">
                <strong>{completed}</strong>{" "}
                <span>{isMr ? "कामे पूर्ण" : isHi ? "कार्य पूर्ण" : "Tasks Done"}</span>
              </div>
            </div>

            {/* 2. Pending Tasks Pill */}
            <div className="fsc-stat-pill pending">
              <div className="fsc-stat-pill-icon pending">
                <ClockIcon size={15} />
              </div>
              <div className="fsc-stat-pill-text">
                <strong>{pending}</strong>{" "}
                <span>{isMr ? "कामे बाकी" : isHi ? "कार्य बाकी" : "Tasks Left"}</span>
              </div>
            </div>

            {/* 3. Total Tasks Pill */}
            <div className="fsc-stat-pill total">
              <div className="fsc-stat-pill-icon total">
                <CalendarIcon size={15} />
              </div>
              <div className="fsc-stat-pill-text">
                <span>{isMr ? "एकूण" : isHi ? "कुल" : "Total"}</span>{" "}
                <strong>{total}</strong>{" "}
                <span>{isMr ? "कामे" : isHi ? "कार्य" : "Tasks"}</span>
              </div>
            </div>
          </div>

          {/* Agricultural Field Graphic Artwork */}
          {/* Agricultural Field Graphic Artwork (Seedling & Tractor) */}
          <div className="fsc-artwork-container" aria-hidden="true">
            <img
              src="/images/farming-progress-illustration.png"
              alt="Agricultural seedling and farm field"
              className="fsc-artwork-img"
            />
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Stage Progression Pipeline (6 Key Stages) */}
      <div className="fsc-stage-pipeline">
        <div className="fsc-pipeline-track" />
        <div className="fsc-stages-row">
          {stages.map((st) => (
            <div key={st.id} className={`fsc-stage-node ${st.status}`}>
              {/* Stage Circle with Badge */}
              <div className="fsc-node-circle-wrap">
                <div className="fsc-node-circle">
                  {st.icon}
                  {st.status === "completed" && (
                    <span className="fsc-node-check-badge">
                      <CheckIcon size={10} />
                    </span>
                  )}
                </div>
              </div>

              {/* Stage Title */}
              <span className="fsc-node-title">{st.title}</span>

              {/* Stage Status Badge */}
              <span className={`fsc-node-badge ${st.status}`}>
                {st.status === "completed"
                  ? isMr ? "पूर्ण" : isHi ? "पूर्ण" : "Done"
                  : st.status === "active"
                  ? isMr ? "सुरू आहे" : isHi ? "चल रहा है" : "In Progress"
                  : isMr ? "आगामी" : isHi ? "आगामी" : "Upcoming"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
