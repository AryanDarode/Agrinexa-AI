import CropIcon from "../common/CropIcon";
import React, { useState, useMemo } from "react";
import {
  CheckIcon,
  XIcon,
  CalendarIcon,
  AlertTriangleIcon,
  LeafIcon,
  SparklesIcon,
  ClockIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from "../common/Icons";
import { getCropImageUrl, handleCropImageError } from "./cropImageMap";
import { getLocalizedTask, getLocalizedStage, getLocalizedCropName } from "./journeyTranslations";
import { apiFetch } from "../../utils/apiConfig";

export default function FullJourneyModal({
  journey,
  language = "en",
  onTaskToggled,
  onClose
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";

  // Filter state
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "pending" | "completed"
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTasks, setExpandedTasks] = useState({}); // { [taskId]: boolean }
  const [togglingTaskId, setTogglingTaskId] = useState(null);

  if (!journey) return null;

  const tasks = journey.tasks || [];
  const completedCount = journey.completed_tasks_count || 0;
  const totalCount = journey.total_tasks_count || tasks.length || 1;
  const remainingCount = Math.max(0, totalCount - completedCount);
  const progressPct = journey.task_progress_percentage || Math.round((completedCount / totalCount) * 100) || 0;
  const cropName = journey.crop_name || "Crop";
  const localizedCropName = getLocalizedCropName(cropName, language);
  const localizedCurrentStage = getLocalizedStage(journey.current_stage, language);
  const cropImage = getCropImageUrl(cropName);

  // Group tasks by Stage preserving chronological sequence
  const stagesList = useMemo(() => {
    const stageMap = new Map();
    tasks.forEach((t) => {
      const stageName = t.stage || "General Management";
      if (!stageMap.has(stageName)) {
        stageMap.set(stageName, {
          name: stageName,
          total: 0,
          completed: 0,
          minDay: t.start_day ?? 0,
          maxDay: t.end_day ?? 0,
          tasks: []
        });
      }
      const stageObj = stageMap.get(stageName);
      stageObj.total += 1;
      if (t.completed) stageObj.completed += 1;
      if (t.start_day !== undefined && t.start_day < stageObj.minDay) stageObj.minDay = t.start_day;
      if (t.end_day !== undefined && t.end_day > stageObj.maxDay) stageObj.maxDay = t.end_day;
      stageObj.tasks.push(t);
    });
    return Array.from(stageMap.values());
  }, [tasks]);

  // Determine stage status
  const getStageStatus = (stage) => {
    if (stage.completed === stage.total && stage.total > 0) return "completed";
    if (journey.current_stage && journey.current_stage.toLowerCase().includes(stage.name.toLowerCase())) {
      return "current";
    }
    // If has uncompleted tasks and earlier than future
    const hasPending = stage.tasks.some((t) => !t.completed);
    if (hasPending && stage.completed > 0) return "current";
    return "upcoming";
  };

  // Filter tasks based on filters and search
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Status filter
      if (statusFilter === "completed" && !t.completed) return false;
      if (statusFilter === "pending" && t.completed) return false;

      // Text search in both localized & original text
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const loc = getLocalizedTask(t, language);
        const matchName = (t.task_name || "").toLowerCase().includes(query) || (loc.task_name || "").toLowerCase().includes(query);
        const matchDesc = (t.description || "").toLowerCase().includes(query) || (loc.description || "").toLowerCase().includes(query);
        const matchStage = (t.stage || "").toLowerCase().includes(query) || (loc.stage || "").toLowerCase().includes(query);
        const matchWhy = (t.why_it_matters || "").toLowerCase().includes(query) || (loc.why_it_matters || "").toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchStage && !matchWhy) return false;
      }

      return true;
    });
  }, [tasks, statusFilter, searchQuery, language]);

  // Toggle single task guidance expanded/collapsed
  const toggleExpand = (taskId) => {
    setExpandedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };

  // Handle task completion toggle with backend sync
  const handleToggle = async (task) => {
    try {
      setTogglingTaskId(task.id);
      const res = await apiFetch(`/api/crop-journey/tasks/${task.id}/toggle`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed })
      });
      if (!res.ok) throw new Error("Task toggle failed");
      const updatedJourney = await res.json();
      onTaskToggled?.(updatedJourney);
    } catch (err) {
      console.error("Error toggling task:", err);
    } finally {
      setTogglingTaskId(null);
    }
  };

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(language === "mr" ? "mr-IN" : language === "hi" ? "hi-IN" : "en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleString(language === "mr" ? "mr-IN" : language === "hi" ? "hi-IN" : "en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="fjm-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="journey-modal-title"
      >
        {/* ==================================================================
            1. POLISHED HEADER WITH CROP BADGE & METADATA
            ================================================================== */}
        <div className="fjm-header">
          <div className="fjm-header-main">
            {/* Crop Thumbnail */}
            <div className="fjm-crop-thumb-wrap">
              <img
                src={cropImage}
                alt={cropName}
                className="fjm-crop-thumb"
                onError={handleCropImageError}
              />
              <span className="fjm-crop-tag-indicator"><CropIcon crop={cropName} size={15} /></span>
            </div>

            {/* Title & Plot Information */}
            <div className="fjm-header-text">
              <div className="fjm-badges-row">
                <span className="fjm-crop-pill">
                  <LeafIcon size={13} />
                  <strong>{localizedCropName}</strong>
                </span>
                {journey.farming_mode === "plan_before_sowing" && (
                  <span className="fjm-mode-pill">
                    {isMr ? "नियोजन मोड" : isHi ? "योजना मोड" : "Planning Mode"}
                  </span>
                )}
              </div>

              <h2 id="journey-modal-title" className="fjm-title">
                {isMr
                  ? "संपूर्ण कृषी प्रवास व कृती आराखडा"
                  : isHi
                  ? "संपूर्ण कृषि यात्रा व कार्य योजना"
                  : "Your Farming Journey & Task Plan"}
              </h2>

              <p className="fjm-subtitle">
                {isMr
                  ? "आपल्या पिकाच्या अचूक जैविक वाढीनुसार शास्त्रीय कृषी कामे"
                  : isHi
                  ? "आपकी फसल के जैविक विकास चक्र के अनुसार वैज्ञानिक कृषि कार्य"
                  : "Scientifically calibrated step-by-step agronomy timeline"}
              </p>
            </div>
          </div>

          {/* Close Button */}
          <button
            type="button"
            className="fjm-close-btn"
            onClick={onClose}
            aria-label="Close dialog"
            title={isMr ? "बंद करा" : isHi ? "बंद करें" : "Close"}
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* ==================================================================
            2. COMPACT STATUS & PROGRESS SUMMARY BAR
            ================================================================== */}
        <div className="fjm-status-summary-bar">
          {/* Current Stage & Day Card */}
          <div className="fjm-stage-status-card">
            <span className="fjm-stage-label">
              {isMr ? "सध्याचा पीक टप्पा:" : isHi ? "वर्तमान फसल अवस्था:" : "Current Crop Stage:"}
            </span>
            <div className="fjm-stage-value-row">
              <span className="fjm-stage-icon">🌾</span>
              <strong className="fjm-stage-name">
                {localizedCurrentStage || (isMr ? "वाढीचा टप्पा" : isHi ? "विकास अवस्था" : "Early Growth")}
              </strong>
              {journey.days_since_sowing !== null && journey.days_since_sowing !== undefined && (
                <span className="fjm-day-chip">
                  {journey.days_since_sowing >= 0
                    ? (isMr
                        ? `दिवस ${journey.days_since_sowing} / ${journey.growth_duration_days || 120}`
                        : isHi
                        ? `दिन ${journey.days_since_sowing} / ${journey.growth_duration_days || 120}`
                        : `Day ${journey.days_since_sowing} of ${journey.growth_duration_days || 120}`)
                    : (isMr
                        ? `पेरणीस ${Math.abs(journey.days_since_sowing)} दिवस बाकी`
                        : isHi
                        ? `बुवाई में ${Math.abs(journey.days_since_sowing)} दिन बाकी`
                        : `${Math.abs(journey.days_since_sowing)} days to sowing`)}
                </span>
              )}
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="fjm-metrics-row">
            <div className="fjm-metric-card progress-card">
              <div className="fjm-metric-header">
                <span className="fjm-metric-label">
                  {isMr ? "एकूण प्रगती" : isHi ? "कुल प्रगति" : "Overall Progress"}
                </span>
                <span className="fjm-metric-val">{progressPct}%</span>
              </div>
              <div className="fjm-progress-track">
                <div
                  className="fjm-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="fjm-metric-card stat-pill completed">
              <span className="fjm-stat-num">{completedCount}</span>
              <span className="fjm-stat-lbl">
                {isMr ? "पूर्ण कामे" : isHi ? "पूर्ण कार्य" : "Completed"}
              </span>
            </div>

            <div className="fjm-metric-card stat-pill pending">
              <span className="fjm-stat-num">{remainingCount}</span>
              <span className="fjm-stat-lbl">
                {isMr ? "बाकी कामे" : isHi ? "शेष कार्य" : "Remaining"}
              </span>
            </div>

            <div className="fjm-metric-card stat-pill total">
              <span className="fjm-stat-num">{totalCount}</span>
              <span className="fjm-stat-lbl">
                {isMr ? "एकूण कामे" : isHi ? "कुल कार्य" : "Total Tasks"}
              </span>
            </div>
          </div>
        </div>


        {/* ==================================================================
            4. FILTER PILLS & SEARCH BAR
            ================================================================== */}
        <div className="fjm-controls-bar">
          <div className="fjm-filter-pills">
            <button
              type="button"
              className={`fjm-filter-btn ${statusFilter === "all" ? "active" : ""}`}
              onClick={() => setStatusFilter("all")}
            >
              {isMr ? "सर्व कामे" : isHi ? "सभी कार्य" : "All Tasks"}
              <span className="fjm-filter-count">{tasks.length}</span>
            </button>
            <button
              type="button"
              className={`fjm-filter-btn ${statusFilter === "pending" ? "active" : ""}`}
              onClick={() => setStatusFilter("pending")}
            >
              {isMr ? "बाकी व आगामी" : isHi ? "शेष एवं आगामी" : "Pending / Due"}
              <span className="fjm-filter-count">{remainingCount}</span>
            </button>
            <button
              type="button"
              className={`fjm-filter-btn ${statusFilter === "completed" ? "active" : ""}`}
              onClick={() => setStatusFilter("completed")}
            >
              {isMr ? "पूर्ण झालेली" : isHi ? "पूर्ण कार्य" : "Completed"}
              <span className="fjm-filter-count">{completedCount}</span>
            </button>
          </div>

          <div className="fjm-search-wrap">
            <input
              type="text"
              className="fjm-search-input"
              placeholder={
                isMr
                  ? "कामे किंवा टप्पे शोधा..."
                  : isHi
                  ? "कार्य या चरण खोजें..."
                  : "Search tasks or keywords..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="fjm-search-clear"
                onClick={() => setSearchQuery("")}
                title="Clear"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* ==================================================================
            5. TASKS TIMELINE CONTAINER
            ================================================================== */}
        <div className="fjm-tasks-scroll-area">
          {filteredTasks.length === 0 ? (
            <div className="fjm-empty-state">
              <div className="fjm-empty-icon">✓</div>
              <h4 className="fjm-empty-title">
                {isMr
                  ? "या फिल्टरमध्ये कोणतीही कामे नाहीत"
                  : isHi
                  ? "इस फ़िल्टर में कोई कार्य नहीं हैं"
                  : "No tasks found in this view"}
              </h4>
              <p className="fjm-empty-subtitle">
                {statusFilter === "completed"
                  ? (isMr
                      ? "अद्याप कोणतीही कामे पूर्ण झालेली नाहीत. कामे पूर्ण झाल्यावर टिक करा!"
                      : isHi
                      ? "अभी तक कोई कार्य पूरा नहीं हुआ है। कार्य पूरा होने पर टिक करें!"
                      : "No tasks completed yet. Check tasks as you complete them on your farm!")
                  : (isMr
                      ? "अभिनंदन! या विभागातील सर्व कामे पूर्ण झाली आहेत."
                      : isHi
                      ? "बधाई हो! इस अनुभाग के सभी कार्य पूरे हो चुके हैं।"
                      : "Great job! All tasks in this section are currently completed.")}
              </p>
              {(statusFilter !== "all" || searchQuery) && (
                <button
                  type="button"
                  className="fjm-reset-filter-btn"
                  onClick={() => {
                    setStatusFilter("all");
                    setSearchQuery("");
                  }}
                >
                  {isMr ? "सर्व कामे दाखवा" : isHi ? "सभी कार्य दिखाएं" : "Reset Filters"}
                </button>
              )}
            </div>
          ) : (
            <div className="fjm-timeline-list">
              {filteredTasks.map((t, idx) => {
                const locTask = getLocalizedTask(t, language);
                const isBusy = togglingTaskId === t.id;
                const isOverdue = t.status === "Needs Attention";
                const isDue = t.status === "Due";
                const isExpanded = !!expandedTasks[t.id];

                const isCompleted = Boolean(t.completed);
                const firstPendingTask = tasks.find((item) => !item.completed);
                const isActive = !isCompleted && (isDue || isOverdue || t.id === firstPendingTask?.id);
                const sequenceNum = tasks.findIndex((item) => item.id === t.id) + 1 || (idx + 1);

                return (
                  <div
                    key={t.id || idx}
                    className={`fjm-task-card ${
                      isCompleted ? "is-completed" : isActive ? "is-active" : isOverdue ? "is-overdue" : isDue ? "is-due" : "is-upcoming"
                    }`}
                  >
                    {/* Left: Numbered Step Indicator & Completion Toggle */}
                    <div className="fjm-toggle-col">
                      <button
                        type="button"
                        className={`fjm-check-toggle ${
                          isCompleted
                            ? "step-completed"
                            : isActive
                            ? "step-active"
                            : "step-upcoming"
                        } ${isBusy ? "busy" : ""}`}
                        onClick={() => handleToggle(t)}
                        disabled={isBusy}
                        title={
                          isCompleted
                            ? (isMr ? "अपूर्ण म्हणून नोंदवा" : isHi ? "अपूर्ण करें" : "Mark as Pending")
                            : (isMr ? "पूर्ण झाले म्हणून नोंदवा ✓" : isHi ? "पूर्ण चिह्नित करें ✓" : "Mark as Completed ✓")
                        }
                        aria-label={`Step ${sequenceNum}: ${locTask.task_name || t.task_name}`}
                      >
                        {isBusy ? (
                          <span className="fjm-toggle-spinner" />
                        ) : (
                          <span className="step-number-text">{sequenceNum}</span>
                        )}
                      </button>
                    </div>

                    {/* Right: Task Details & Content */}
                    <div className="fjm-card-content">
                      {/* Top Meta Line: Stage + Due Date + Status */}
                      <div className="fjm-meta-row">
                        <div className="fjm-meta-left">
                          <span className="fjm-stage-pill">{locTask.stage || t.stage}</span>

                          {t.due_date && (
                            <span
                              className={`fjm-due-pill ${
                                isOverdue ? "overdue" : isDue ? "due" : ""
                              }`}
                            >
                              <CalendarIcon size={12} />
                              <span>
                                {isOverdue
                                  ? (isMr ? `विलंब: ${formatDate(t.due_date)}` : isHi ? `विलंब: ${formatDate(t.due_date)}` : `Overdue: ${formatDate(t.due_date)}`)
                                  : isDue
                                  ? (isMr ? `आज देय: ${formatDate(t.due_date)}` : isHi ? `आज देय: ${formatDate(t.due_date)}` : `Due Now: ${formatDate(t.due_date)}`)
                                  : (isMr ? `नियोजित: ${formatDate(t.due_date)}` : isHi ? `नियोजित: ${formatDate(t.due_date)}` : `${formatDate(t.due_date)}`)}
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="fjm-meta-right">
                          {t.completed ? (
                            <span className="fjm-status-badge completed">
                              <CheckIcon size={12} />
                              <span>{isMr ? "पूर्ण झाले" : isHi ? "पूर्ण" : "Completed"}</span>
                            </span>
                          ) : isOverdue ? (
                            <span className="fjm-status-badge overdue">
                              <AlertTriangleIcon size={12} />
                              <span>{isMr ? "तातडीने लक्ष द्या" : isHi ? "ध्यान दें" : "Action Needed"}</span>
                            </span>
                          ) : isDue ? (
                            <span className="fjm-status-badge due">
                              <ClockIcon size={12} />
                              <span>{isMr ? "सध्या सुरू" : isHi ? "सक्रिय" : "Active / Due"}</span>
                            </span>
                          ) : (
                            <span className="fjm-status-badge upcoming">
                              <span>{isMr ? "आगामी" : isHi ? "आगामी" : "Upcoming"}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Task Title (Dignified styling, never struck-through) */}
                      <h4 className={`fjm-task-title ${t.completed ? "done" : ""}`}>
                        {locTask.task_name || t.task_name}
                      </h4>

                      {/* Short Description Preview */}
                      <p className="fjm-task-description">
                        {locTask.description || t.description}
                      </p>

                      {/* Weather Advisory Alert Callout (If Present) */}
                      {(locTask.weather_warning || t.weather_warning) && (
                        <div className="fjm-weather-alert-box">
                          <div className="fjm-weather-alert-icon">
                            <AlertTriangleIcon size={16} />
                          </div>
                          <div className="fjm-weather-alert-text">
                            <strong>
                              {isMr ? "हवामान इशारा व खबरदारी:" : isHi ? "मौसम सावधानी:" : "Weather Caution & Timing:"}
                            </strong>{" "}
                            {locTask.weather_warning || t.weather_warning}
                          </div>
                        </div>
                      )}

                      {/* Expand / Collapse Details Button */}
                      {((locTask.why_it_matters || t.why_it_matters) || (locTask.description || t.description) || t.completed_at) && (
                        <div className="fjm-accordion-wrap">
                          <button
                            type="button"
                            className="fjm-guidance-toggle-btn"
                            onClick={() => toggleExpand(t.id)}
                            aria-expanded={isExpanded}
                          >
                            <span>
                              {isExpanded
                                ? (isMr ? "तपशील लपवा" : isHi ? "विवरण छिपाएं" : "Hide Details")
                                : (isMr ? "तपशील व कृषी सल्ला पहा" : isHi ? "विवरण एवं कृषि सलाह देखें" : "View Agronomy Details & Guidance")}
                            </span>
                            {isExpanded ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
                          </button>

                          {/* Expandable Section */}
                          {isExpanded && (
                            <div className="fjm-guidance-drawer">
                              {(locTask.why_it_matters || t.why_it_matters) && (
                                <div className="fjm-why-matters-box">
                                  <div className="fjm-why-header">
                                    <SparklesIcon size={14} />
                                    <span>
                                      {isMr
                                        ? "हे काम का महत्त्वाचे आहे? (तज्ज्ञ सल्ला)"
                                        : isHi
                                        ? "यह कार्य क्यों महत्वपूर्ण है? (विशेषज्ञ सलाह)"
                                        : "Why This Matters (Agronomic Insight)"}
                                    </span>
                                  </div>
                                  <p className="fjm-why-text">{locTask.why_it_matters || t.why_it_matters}</p>
                                </div>
                              )}

                              {t.completed && t.completed_at && (
                                <div className="fjm-completion-timestamp">
                                  <CheckIcon size={13} />
                                  <span>
                                    {isMr
                                      ? `पूर्ण केल्याची नोंद: ${formatDateTime(t.completed_at)}`
                                      : isHi
                                      ? `पूर्ण होने का समय: ${formatDateTime(t.completed_at)}`
                                      : `Logged as completed on: ${formatDateTime(t.completed_at)}`}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ==================================================================
            6. MODAL FOOTER
            ================================================================== */}
        <div className="fjm-footer">
          <div className="fjm-footer-info">
            <span className="fjm-footer-hint">
              🌱 {isMr
                ? "प्रत्येक काम शेतात पूर्ण केल्यावर वरील बटनावर टिक करा. आपली प्रगती आपोआप जतन होईल."
                : isHi
                ? "खेत में कार्य पूरा होने पर बटन पर टिक करें। आपकी प्रगति स्वतः सुरक्षित होगी।"
                : "Check each task as you complete it in your farm. Your progress saves automatically."}
            </span>
          </div>
          <button
            type="button"
            className="fjm-footer-close-btn"
            onClick={onClose}
          >
            {isMr ? "बंद करा" : isHi ? "बंद करें" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
