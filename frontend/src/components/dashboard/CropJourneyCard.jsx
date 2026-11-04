import React, { useState } from "react";
import Card from "../common/Card";
import Button from "../common/Button";
import { getCropImageUrl, handleCropImageError } from "../crops/cropImageMap";
import { CalendarIcon, CheckIcon, LeafIcon, SparklesIcon, AlertTriangleIcon, ChevronRightIcon, EditIcon } from "../common/Icons";
import FarmingSpeedometer from "./FarmingSpeedometer";
import { getLocalizedTask, getLocalizedStage, getLocalizedCropName } from "../crops/journeyTranslations";
import { apiFetch } from "../../utils/apiConfig";

export default function CropJourneyCard({
  journey,
  locationName,
  language = "en",
  onOpenFullJourney,
  onTaskToggled,
  onUpdateSowingDate
}) {
  const isMr = language === "mr";
  const isHi = language === "hi";

  const [togglingTaskId, setTogglingTaskId] = useState(null);
  const [editingDate, setEditingDate] = useState(false);
  const [newSowingDate, setNewSowingDate] = useState(journey?.sowing_date || "");
  const [savingDate, setSavingDate] = useState(false);

  if (!journey) return null;

  const cropName = journey.crop_name || "Crop";
  const localizedCropName = getLocalizedCropName(cropName, language);
  const localizedCurrentStage = getLocalizedStage(journey.current_stage, language);
  const cropImage = getCropImageUrl(cropName);
  const tasks = journey.tasks || [];
  const completedCount = journey.completed_tasks_count || 0;
  const totalCount = journey.total_tasks_count || 1;
  const taskProgressPct = journey.task_progress_percentage || 0;
  const nextStep = journey.next_step;
  const isPlanMode = journey.farming_mode === "plan_before_sowing";

  // Immediate task toggle handler
  const handleToggle = async (taskId, currentCompleted) => {
    try {
      setTogglingTaskId(taskId);
      const res = await apiFetch(`/api/crop-journey/tasks/${taskId}/toggle`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentCompleted })
      });
      if (!res.ok) throw new Error("Toggle task failed");
      const updatedJourney = await res.json();
      onTaskToggled?.(updatedJourney);
    } catch (err) {
      console.error("Error toggling task:", err);
    } finally {
      setTogglingTaskId(null);
    }
  };

  // Sowing Date Update handler
  const handleSaveDate = async () => {
    if (!newSowingDate) return;
    try {
      setSavingDate(true);
      const res = await apiFetch(`/api/crop-journey/${journey.id}/update-sowing-date`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sowing_date: newSowingDate })
      });
      if (!res.ok) throw new Error("Failed to update sowing date");
      const updatedJourney = await res.json();
      onUpdateSowingDate?.(updatedJourney);
      setEditingDate(false);
    } catch (err) {
      console.error("Error updating date:", err);
    } finally {
      setSavingDate(false);
    }
  };

  // Next 3 pending tasks
  const pendingTasks = tasks.filter(t => !t.completed).slice(0, 3);

  return (
    <Card className="crop-journey-dashboard-card">
      {/* Top Banner with Crop Image & Metadata */}
      <div className="cjc-header-banner">
        <div className="cjc-crop-visual">
          <img
            src={cropImage}
            alt={cropName}
            className="cjc-crop-img"
            onError={handleCropImageError}
          />
        </div>

        <div className="cjc-crop-details">
          <div className="cjc-badge-row">
            <span className="cjc-mode-badge">
              {isPlanMode ? "🌱 " + (isMr ? "नियोजित पीक" : isHi ? "नियोजित फसल" : "Planned Crop") : "🌾 " + (isMr ? "पेरणी झालेले पीक" : isHi ? "बोई गई फसल" : "Active Crop")}
            </span>
            <span className="cjc-location-badge">📍 {locationName || "Farm"}</span>
          </div>

          <h3 className="cjc-crop-title">{localizedCropName || cropName}</h3>

          <div className="cjc-dates-row">
            <div className="cjc-date-item">
              <span className="cjc-date-lbl">
                {isPlanMode ? (isMr ? "अंदाजित पेरणी:" : isHi ? "नियोजित बुवाई:" : "Planned Sowing:") : (isMr ? "पेरणी तारीख:" : isHi ? "बुवाई तिथि:" : "Sowing Date:")}
              </span>
              <strong className="cjc-date-val">
                {journey.sowing_date ? new Date(journey.sowing_date).toLocaleDateString() : (isMr ? "अजून ठरवले नाही" : "Not yet set")}
              </strong>
              <button
                type="button"
                className="cjc-edit-date-btn"
                onClick={() => setEditingDate(!editingDate)}
                title="Change sowing date"
              >
                <EditIcon size={12} />
              </button>
            </div>

            {journey.sowing_window_start && journey.sowing_window_end && (
              <div className="cjc-date-item window">
                <span className="cjc-date-lbl">
                  {isMr ? "सुचवलेली खिडकी:" : isHi ? "सुझाई गई अवधि:" : "Sowing Window:"}
                </span>
                <span className="cjc-window-val">
                  {new Date(journey.sowing_window_start).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {new Date(journey.sowing_window_end).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Biological Stage Callout */}
        <div className="cjc-stage-box">
          <span className="cjc-stage-lbl">
            {isMr ? "जैविक पीक वाढ टप्पा" : isHi ? "जैविक फसल अवस्था" : "Estimated Crop Stage"}
          </span>
          <strong className="cjc-stage-name">
            {localizedCurrentStage || journey.current_stage || "Early Establishment"}
          </strong>
          {journey.days_since_sowing !== null && (
            <span className="cjc-stage-days">
              {journey.days_since_sowing >= 0
                ? (isMr ? `पेरणीनंतरचे दिवस: ${journey.days_since_sowing}` : `Day ${journey.days_since_sowing} of ${journey.growth_duration_days || 120}`)
                : (isMr ? `पेरणीस ${Math.abs(journey.days_since_sowing)} दिवस बाकी` : `${Math.abs(journey.days_since_sowing)} days to sowing`)}
            </span>
          )}
        </div>
      </div>

      {/* Inline Sowing Date Editor */}
      {editingDate && (
        <div className="cjc-date-edit-bar">
          <span>{isMr ? "नवीन पेरणी तारीख निवडा:" : isHi ? "नई बुवाई तिथि चुनें:" : "Update Sowing Date:"}</span>
          <input
            type="date"
            className="cjc-date-input"
            value={newSowingDate}
            onChange={(e) => setNewSowingDate(e.target.value)}
          />
          <button
            type="button"
            className="cjc-save-date-btn"
            onClick={handleSaveDate}
            disabled={savingDate}
          >
            {savingDate ? "..." : (isMr ? "जतन करा" : isHi ? "सहेजें" : "Save")}
          </button>
          <button
            type="button"
            className="cjc-cancel-date-btn"
            onClick={() => setEditingDate(false)}
          >
            {isMr ? "रद्द" : "Cancel"}
          </button>
        </div>
      )}

      {/* Farming Task Progress Speedometer */}
      <FarmingSpeedometer
        journey={journey}
        language={language}
      />

      {/* Prominent "Your Next Step" Callout */}
      {nextStep && (() => {
        const locNextStep = getLocalizedTask(
          {
            task_name: nextStep.task_name,
            description: nextStep.what_to_do,
            why_it_matters: nextStep.why_it_matters,
            weather_warning: nextStep.weather_warning,
            stage: nextStep.stage,
            task_key: nextStep.task_key
          },
          language
        );

        return (
          <div className="cjc-next-step-hero">
            <div className="cjc-next-step-badge">
              <SparklesIcon size={14} />
              <span>
                {isMr ? "तुमचे पुढील पाऊल" : isHi ? "आपका अगला कदम" : "Your Next Step"}
              </span>
            </div>

            <div className="cjc-next-step-content">
              <div className="cjc-next-step-info">
                <h4 className="cjc-next-step-title">{locNextStep.task_name || nextStep.task_name}</h4>
                <p className="cjc-next-step-what">{locNextStep.description || nextStep.what_to_do}</p>
                <div className="cjc-next-step-why">
                  <strong>💡 {isMr ? "महत्त्व:" : isHi ? "महत्व:" : "Why:"}</strong> {locNextStep.why_it_matters || nextStep.why_it_matters}
                </div>
                {(locNextStep.weather_warning || nextStep.weather_warning) && (
                  <div className="cjc-next-step-weather">
                    <AlertTriangleIcon size={14} />
                    <span>{locNextStep.weather_warning || nextStep.weather_warning}</span>
                  </div>
                )}
              </div>

              <div className="cjc-next-step-action-col">
                {nextStep.due_date && (
                  <span className={`cjc-due-pill ${nextStep.status === "Needs Attention" ? "overdue" : ""}`}>
                    <CalendarIcon size={12} />
                    {new Date(nextStep.due_date).toLocaleDateString()}
                  </span>
                )}
                <button
                  type="button"
                  className="cjc-mark-done-btn"
                  onClick={() => handleToggle(nextStep.task_id, false)}
                  disabled={togglingTaskId === nextStep.task_id}
                >
                  <CheckIcon size={16} />
                  <span>{isMr ? "पूर्ण झाले म्हणून नोंदवा ✓" : isHi ? "पूर्ण हुआ ✓" : "Mark as Done ✓"}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Upcoming Tasks Quick-List */}
      {pendingTasks.length > 0 && (
        <div className="cjc-upcoming-section">
          <div className="cjc-upcoming-header">
            <span className="cjc-upcoming-title">
              {isMr ? "आगामी कृषी कामे:" : isHi ? "आगामी कार्य:" : "Upcoming Tasks:"}
            </span>
            <button
              type="button"
              className="cjc-view-all-link"
              onClick={onOpenFullJourney}
            >
              <span>{isMr ? "सर्व पहा" : isHi ? "सभी देखें" : "View All"} ({tasks.length})</span>
              <ChevronRightIcon size={14} />
            </button>
          </div>

          <div className="cjc-upcoming-list">
            {pendingTasks.map((t) => {
              const locTask = getLocalizedTask(t, language);
              const isTaskDone = Boolean(t.completed);
              const firstPendingTask = tasks?.find((item) => !item.completed);
              const isTaskActive = !isTaskDone && (t.status === "Due" || t.status === "Needs Attention" || t.id === firstPendingTask?.id);
              const sequenceNum = tasks?.findIndex((item) => item.id === t.id) + 1 || 1;

              return (
                <div key={t.id} className="cjc-upcoming-item">
                  <button
                    type="button"
                    className={`cjc-step-badge ${
                      isTaskDone
                        ? "step-completed"
                        : isTaskActive
                        ? "step-active"
                        : "step-upcoming"
                    }`}
                    onClick={() => handleToggle(t.id, t.completed)}
                    disabled={togglingTaskId === t.id}
                    title={
                      isTaskDone
                        ? (isMr ? "अपूर्ण म्हणून नोंदवा" : isHi ? "अपूर्ण करें" : "Mark as Pending")
                        : (isMr ? "पूर्ण झाले म्हणून नोंदवा ✓" : isHi ? "पूर्ण चिह्नित करें ✓" : "Mark as Completed ✓")
                    }
                    aria-label={`Step ${sequenceNum}: ${locTask.task_name || t.task_name}`}
                  >
                    <span className="step-number-text">{sequenceNum}</span>
                  </button>
                  <div className="cjc-task-info">
                    <span className="cjc-task-name">{locTask.task_name || t.task_name}</span>
                    <span className="cjc-task-stage">{locTask.stage || t.stage}</span>
                  </div>
                  {t.due_date && (
                    <span className="cjc-task-due">
                      {new Date(t.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="cjc-card-footer">
        <Button
          variant="primary"
          size="md"
          icon={<LeafIcon size={16} />}
          onClick={onOpenFullJourney}
        >
          {isMr ? "संपूर्ण पीक प्रवास उघडा" : isHi ? "संपूर्ण फसल यात्रा खोलें" : "Open Complete Crop Journey"}
        </Button>
      </div>
    </Card>
  );
}
