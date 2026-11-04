import CropIcon from "../common/CropIcon";
import { CropCyclesIcon, ActiveCropsIcon, HarvestsIcon, TotalYieldIcon } from "../common/DashboardStatIcons";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import NextCropAdvisorPanel from "./NextCropAdvisorPanel";
import Card from "../common/Card";
import SectionHeader from "../common/SectionHeader";
import Button from "../common/Button";
import Skeleton from "../common/Skeleton";
import EmptyState from "../common/EmptyState";
import translations from "../../translations";
import { 
  PlusIcon, 
  CalendarIcon, 
  ClockIcon, 
  XIcon, 
  CheckIcon, 
  EditIcon, 
  TrashIcon, 
  ArchiveIcon, 
  ShieldCheckIcon, 
  AlertTriangleIcon,
  ChevronRightIcon,
  LeafIcon,
  MapPinIcon,
  RefreshCwIcon
} from "../common/Icons";
import { getCropDisplayName, getSeasonDisplayName } from "../../utils/agriculturalI18n";
import { apiFetch } from "../../utils/apiConfig";

// Crop emojis for visual delight
const CROP_EMOJIS = {
  Soybean: "🌱",
  Cotton: "🌿",
  Rice: "🌾",
  Wheat: "🌾",
  Sugarcane: "🎋",
  Maize: "🌽",
  Chickpea: "🧆",
  Jowar: "🌾",
  Bajra: "🌾",
  Groundnut: "🥜",
  Tur: "🌱",
  Onion: "🧅",
  Turmeric: "🫚",
  default: "🌿"
};

export default function FarmHistoryView({
  farmerId,
  farmerDetails,
  language = "en",
  onRefreshJourneys,
  onNavigateToCrops
}) {
  const t = translations[language] || translations.en;

  // Data state
  const [cycles, setCycles] = useState([]);
  const [stats, setStats] = useState({
    total_cycles: 0,
    active_cycles: 0,
    completed_cycles: 0,
    cancelled_cycles: 0,
    total_yield_kg: 0,
    total_area_acres: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [activeFilter, setActiveFilter] = useState("all"); // "all", "Active", "Completed", "Archived", "Cancelled"
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [selectedCycleForDetail, setSelectedCycleForDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [cycleDetailData, setCycleDetailData] = useState(null);

  const [harvestModalCycle, setHarvestModalCycle] = useState(null);
  const [harvestDate, setHarvestDate] = useState(new Date().toISOString().split("T")[0]);
  const [harvestYield, setHarvestYield] = useState("");
  const [harvestNotes, setHarvestNotes] = useState("");
  const [submittingHarvest, setSubmittingHarvest] = useState(false);
  const [harvestError, setHarvestError] = useState("");

  const [editModalCycle, setEditModalCycle] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [submittingEdit, setSubmittingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  const [deleteModalCycle, setDeleteModalCycle] = useState(null);
  const [submittingDelete, setSubmittingDelete] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    crop: "Soybean",
    season: "Kharif",
    area: farmerDetails?.area || 1.0,
    plotName: "Main Farm Plot",
    sowingDate: new Date(Date.now() - 90 * 86400000).toISOString().split("T")[0],
    harvestDate: new Date().toISOString().split("T")[0],
    actualYieldKg: "",
    notes: ""
  });
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addError, setAddError] = useState("");

  // Next Crop Advisor state
  const [advisorCycle, setAdvisorCycle] = useState(null); // which cycle to advise on (null = latest)

  // ==========================================
  // FETCH FARMING HISTORY
  // ==========================================
  const fetchHistory = useCallback(async () => {
    if (!farmerId) return;
    try {
      setLoading(true);
      setError(null);
      const url = `/api/farming-history/${farmerId}${activeFilter !== "all" ? `?status=${activeFilter}` : ""}`;
      const res = await apiFetch(url);
      if (!res.ok) {
        throw new Error("Failed to load farming history");
      }
      const data = await res.json();
      setCycles(data.cycles || []);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      console.error("Error fetching farming history:", err);
      setError(err.message || "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, [farmerId, activeFilter]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // ==========================================
  // FETCH CYCLE DETAIL
  // ==========================================
  const handleOpenDetail = async (cycle) => {
    setSelectedCycleForDetail(cycle);
    setLoadingDetail(true);
    setCycleDetailData(null);
    try {
      const res = await apiFetch(`/api/farming-history/${farmerId}/${cycle.id}`);
      if (res.ok) {
        const data = await res.json();
        setCycleDetailData(data.cycle);
      }
    } catch (err) {
      console.error("Error fetching cycle detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Toggle a task directly inside the detail modal
  const handleToggleTaskInModal = async (taskId, currentCompleted) => {
    try {
      const res = await apiFetch(`/api/crop-journey/tasks/${taskId}/toggle`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentCompleted })
      });
      if (res.ok) {
        const updatedJourney = await res.json();
        setCycleDetailData(updatedJourney);
        // Refresh history list in background
        fetchHistory();
        onRefreshJourneys?.();
      }
    } catch (err) {
      console.error("Error toggling task:", err);
    }
  };

  // ==========================================
  // COMPLETE HARVEST ACTION
  // ==========================================
  const handleOpenHarvest = (cycle) => {
    setHarvestModalCycle(cycle);
    setHarvestDate(new Date().toISOString().split("T")[0]);
    setHarvestYield(cycle.actual_yield_kg || "");
    setHarvestNotes(cycle.notes || "");
    setHarvestError("");
  };

  const handleConfirmHarvest = async (e) => {
    e.preventDefault();
    if (!harvestDate) {
      setHarvestError(t.harvestDateRequired || "Please select a harvest date.");
      return;
    }

    try {
      setSubmittingHarvest(true);
      setHarvestError("");
      const payload = {
        farmer_id: farmerId,
        actual_harvest_date: harvestDate,
        actual_yield_kg: harvestYield ? parseFloat(harvestYield) : null,
        notes: harvestNotes.trim() || null
      };

      const res = await apiFetch(`/api/farming-history/${harvestModalCycle.id}/complete-harvest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Failed to record harvest");
      }

      setHarvestModalCycle(null);
      fetchHistory();
      onRefreshJourneys?.();
    } catch (err) {
      console.error("Harvest error:", err);
      setHarvestError(err.message || "Failed to complete harvest");
    } finally {
      setSubmittingHarvest(false);
    }
  };

  // ==========================================
  // EDIT CYCLE ACTION
  // ==========================================
  const handleOpenEdit = (cycle) => {
    setEditModalCycle(cycle);
    setEditForm({
      plot_name: cycle.plot_name || "Main Farm Plot",
      crop_name: cycle.crop_name || "",
      sowing_date: cycle.sowing_date || "",
      actual_harvest_date: cycle.actual_harvest_date || "",
      actual_yield_kg: cycle.actual_yield_kg !== null && cycle.actual_yield_kg !== undefined ? cycle.actual_yield_kg : "",
      season: cycle.season || "Kharif",
      area: cycle.area || 1.0,
      status: cycle.status || "Active",
      notes: cycle.notes || ""
    });
    setEditError("");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingEdit(true);
      setEditError("");

      const payload = {
        farmer_id: farmerId,
        plot_name: editForm.plot_name,
        crop_name: editForm.crop_name,
        sowing_date: editForm.sowing_date || null,
        actual_harvest_date: editForm.actual_harvest_date || null,
        actual_yield_kg: editForm.actual_yield_kg !== "" ? parseFloat(editForm.actual_yield_kg) : null,
        season: editForm.season,
        area: editForm.area ? parseFloat(editForm.area) : null,
        status: editForm.status,
        notes: editForm.notes
      };

      const res = await apiFetch(`/api/farming-history/${editModalCycle.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Failed to update cycle details");
      }

      setEditModalCycle(null);
      fetchHistory();
      onRefreshJourneys?.();
    } catch (err) {
      console.error("Edit error:", err);
      setEditError(err.message || "Failed to update record");
    } finally {
      setSubmittingEdit(false);
    }
  };

  // ==========================================
  // DELETE CYCLE ACTION
  // ==========================================
  const handleOpenDelete = (cycle) => {
    setDeleteModalCycle(cycle);
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalCycle) return;
    try {
      setSubmittingDelete(true);
      const res = await apiFetch(`/api/farming-history/${deleteModalCycle.id}?farmer_id=${farmerId}`, {
        method: "DELETE"
      });

      if (!res.ok) {
        throw new Error("Failed to delete record");
      }

      setDeleteModalCycle(null);
      fetchHistory();
      onRefreshJourneys?.();
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.message || "Failed to delete farming cycle record");
    } finally {
      setSubmittingDelete(false);
    }
  };

  // ==========================================
  // ADD PAST CYCLE ACTION
  // ==========================================
  const handleSaveAddCycle = async (e) => {
    e.preventDefault();
    if (!addForm.crop) {
      setAddError("Please select or enter a crop name.");
      return;
    }
    try {
      setSubmittingAdd(true);
      setAddError("");

      // 1. First confirm journey to instantiate full lifecycle & tasks
      const journeyPayload = {
        farmer_id: farmerId,
        crop_name: addForm.crop,
        farming_mode: "already_sown",
        sowing_date: addForm.sowingDate,
        plot_name: addForm.plotName || "Historical Plot"
      };

      const jRes = await apiFetch("/api/crop-journey/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(journeyPayload)
      });

      if (!jRes.ok) {
        throw new Error("Failed to initialize crop lifecycle");
      }

      const createdJourney = await jRes.json();

      // 2. Immediately complete harvest if harvest date is specified
      if (addForm.harvestDate) {
        const harvestPayload = {
          farmer_id: farmerId,
          actual_harvest_date: addForm.harvestDate,
          actual_yield_kg: addForm.actualYieldKg ? parseFloat(addForm.actualYieldKg) : null,
          notes: addForm.notes
        };
        await apiFetch(`/api/farming-history/${createdJourney.id}/complete-harvest`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(harvestPayload)
        });
      }

      setShowAddModal(false);
      setAddForm({
        crop: "Soybean",
        season: "Kharif",
        area: farmerDetails?.area || 1.0,
        plotName: "Main Farm Plot",
        sowingDate: new Date(Date.now() - 90 * 86400000).toISOString().split("T")[0],
        harvestDate: new Date().toISOString().split("T")[0],
        actualYieldKg: "",
        notes: ""
      });
      fetchHistory();
      onRefreshJourneys?.();
    } catch (err) {
      console.error("Add cycle error:", err);
      setAddError(err.message || "Failed to save historical cycle");
    } finally {
      setSubmittingAdd(false);
    }
  };

  // ==========================================
  // FILTERED CYCLES
  // ==========================================
  const filteredCycles = useMemo(() => {
    if (!searchQuery.trim()) return cycles;
    const q = searchQuery.toLowerCase().trim();
    return cycles.filter(c => 
      c.crop_name?.toLowerCase().includes(q) ||
      c.plot_name?.toLowerCase().includes(q) ||
      c.season?.toLowerCase().includes(q) ||
      c.status?.toLowerCase().includes(q)
    );
  }, [cycles, searchQuery]);

  // Helper for status badge styling
  const renderStatusBadge = (statusName) => {
    const s = (statusName || "Active").toLowerCase();
    let badgeClass = "history-badge-active";
    let icon = <span className="status-dot-pulse"></span>;
    let label = t.statusActive || "Active";

    if (s === "completed" || s === "harvested") {
      badgeClass = "history-badge-completed";
      icon = <CheckIcon size={14} color="#0284c7" />;
      label = t.statusCompleted || "Harvested";
    } else if (s === "archived") {
      badgeClass = "history-badge-archived";
      icon = <ArchiveIcon size={14} color="#64748b" />;
      label = t.statusArchived || "Archived";
    } else if (s === "cancelled" || s === "failed") {
      badgeClass = "history-badge-cancelled";
      icon = <XIcon size={14} color="#ea580c" />;
      label = t.statusCancelled || "Cancelled";
    }

    return (
      <span className={`history-status-badge ${badgeClass}`}>
        {icon}
        {label}
      </span>
    );
  };

  return (
    <div className="farming-history-wrapper">
      {/* 1. Header & Title */}
      <div className="history-header-section">
        <div>
          <h2 className="history-main-title">{t.farmingHistoryTitle || "Farming History & Crop Cycles"}</h2>
          <p className="history-main-subtitle">
            {t.farmingHistorySubtitle || "Track complete lifecycle, past harvests, task progress, and agricultural yield records."}
          </p>
        </div>
        <div className="history-header-actions">
          <button 
            type="button" 
            className="history-add-cycle-btn"
            onClick={() => setShowAddModal(true)}
          >
            <PlusIcon size={18} />
            <span>{t.addNewCycleBtn || "Add Past Cycle"}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Statistics Overview Bar */}
      <div className="history-stats-grid">
        <div className="history-stat-card">
          <div className="stat-card-icon stat-icon-total">
            <CropCyclesIcon size={32} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-value">{stats.total_cycles}</span>
            <span className="stat-card-label">{t.totalCyclesLabel || "Total Cycles"}</span>
          </div>
        </div>

        <div className="history-stat-card">
          <div className="stat-card-icon stat-icon-active">
            <ActiveCropsIcon size={32} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-value">{stats.active_cycles}</span>
            <span className="stat-card-label">{t.activeCyclesLabel || "Active Crops"}</span>
          </div>
        </div>

        <div className="history-stat-card">
          <div className="stat-card-icon stat-icon-harvested">
            <HarvestsIcon size={32} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-value">{stats.completed_cycles}</span>
            <span className="stat-card-label">{t.completedHarvestsLabel || "Completed Harvests"}</span>
          </div>
        </div>

        <div className="history-stat-card">
          <div className="stat-card-icon stat-icon-yield">
            <TotalYieldIcon size={32} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-value">
              {stats.total_yield_kg > 0 ? `${stats.total_yield_kg.toLocaleString()} kg` : "—"}
            </span>
            <span className="stat-card-label">{t.totalYieldLabel || "Total Harvested Yield"}</span>
          </div>
        </div>
      </div>

      {/* 3. Filters & Search Bar */}
      <div className="history-controls-bar">
        <div className="history-filter-tabs">
          {[
            { id: "all", label: t.filterAll || "All Cycles" },
            { id: "Active", label: t.filterActive || "Active" },
            { id: "Completed", label: t.filterCompleted || "Completed" },
            { id: "Archived", label: t.filterArchived || "Archived" },
            { id: "Cancelled", label: t.filterCancelled || "Cancelled" }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`history-filter-tab ${activeFilter === tab.id ? "active" : ""}`}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="history-search-box">
          <input
            type="text"
            className="history-search-input"
            placeholder={t.searchHistoryPlaceholder || "Search by crop or plot..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 4. Main Cycles List */}
      {loading ? (
        <div className="history-skeleton-container">
          {[1, 2, 3].map((i) => (
            <div key={i} className="history-card-skeleton">
              <Skeleton width="30%" height="28px" style={{ marginBottom: "14px" }} />
              <Skeleton width="85%" height="18px" style={{ marginBottom: "10px" }} />
              <Skeleton width="60%" height="16px" />
            </div>
          ))}
        </div>
      ) : filteredCycles.length === 0 ? (
        <div className="history-empty-container">
          <div className="history-empty-illustration">🌱</div>
          <h3 className="history-empty-title">
            {searchQuery ? "No matching crop cycles found" : (t.emptyHistoryTitle || "No Farming History Yet")}
          </h3>
          <p className="history-empty-subtitle">
            {searchQuery 
              ? "Try adjusting your search query or switching filter tabs."
              : (t.emptyHistorySubtitle || "When you select and confirm crops or record completed harvests, your full farming journey will appear here.")
            }
          </p>
          {!searchQuery && onNavigateToCrops && (
            <button 
              type="button" 
              className="history-empty-cta-btn"
              onClick={onNavigateToCrops}
            >
              {t.startFirstCycleBtn || "Start Crop Journey"}
            </button>
          )}
        </div>
      ) : (
        <div className="history-cycles-grid">
          {filteredCycles.map((cycle) => {
            const cropEmoji = CROP_EMOJIS[cycle.crop_name] || CROP_EMOJIS.default;
            const cropDisplay = getCropDisplayName(cycle.crop_name, language);
            const seasonDisplay = getSeasonDisplayName(cycle.season, language);
            const isActive = cycle.is_active && (cycle.status || "Active").toLowerCase() === "active";

            return (
              <div key={cycle.id} className={`history-cycle-card ${isActive ? "card-is-active" : ""}`}>
                {/* Card Top Row */}
                <div className="cycle-card-header">
                  <div className="cycle-title-group">
                    <span className="cycle-crop-avatar"><CropIcon crop={cycle.crop_name} size={30} /></span>
                    <div>
                      <h3 className="cycle-crop-name">{cropDisplay}</h3>
                      {cycle.district && (
                        <div className="cycle-meta-row">
                          <span className="cycle-district-tag">{cycle.district}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="cycle-status-wrap">
                    {renderStatusBadge(cycle.status)}
                  </div>
                </div>

                {/* Key Metrics Matrix */}
                <div className="cycle-metrics-matrix">
                  <div className="cycle-metric-box">
                    <span className="metric-box-label">{t.sowingDateLabel || "Sowing Date"}</span>
                    <span className="metric-box-val">{cycle.sowing_date || "—"}</span>
                  </div>

                  <div className="cycle-metric-box">
                    <span className="metric-box-label">
                      {cycle.actual_harvest_date 
                        ? (t.actualHarvestDateLabel || "Harvest Date")
                        : (t.estHarvestDateLabel || "Est. Harvest")}
                    </span>
                    <span className="metric-box-val">
                      {cycle.actual_harvest_date || cycle.estimated_harvest_date || "—"}
                    </span>
                  </div>

                  <div className="cycle-metric-box">
                    <span className="metric-box-label">{t.seasonLabel || "Season"} / {t.areaLabel || "Area"}</span>
                    <span className="metric-box-val">
                      {seasonDisplay || "Kharif"} • {cycle.area ? `${cycle.area} ac` : "1 ac"}
                    </span>
                  </div>

                  <div className="cycle-metric-box">
                    <span className="metric-box-label">{t.actualYieldLabel || "Harvest Yield"}</span>
                    <span className="metric-box-val val-highlight">
                      {cycle.actual_yield_kg !== null && cycle.actual_yield_kg !== undefined
                        ? `${cycle.actual_yield_kg.toLocaleString()} kg`
                        : "—"}
                    </span>
                  </div>
                </div>

                {/* Progress Bar & Stage Info */}
                <div className="cycle-progress-section">
                  <div className="cycle-progress-labels">
                    <span className="cycle-stage-badge">
                      {cycle.current_stage || "In Progress"}
                    </span>
                    <span className="cycle-progress-percent">
                      {cycle.completed_tasks_count || 0}/{cycle.total_tasks_count || 0} {t.tasksCompletedLabel || "tasks"} ({cycle.task_progress_percentage || 0}%)
                    </span>
                  </div>
                  <div className="cycle-progress-track">
                    <div 
                      className="cycle-progress-fill"
                      style={{ width: `${Math.min(100, cycle.task_progress_percentage || 0)}%` }}
                    />
                  </div>
                </div>

                {/* Notes (if recorded) */}
                {cycle.notes && (
                  <div className="cycle-notes-preview">
                    <span className="cycle-notes-icon">📝</span>
                    <p className="cycle-notes-text">{cycle.notes}</p>
                  </div>
                )}

                {/* Card Bottom Actions */}
                <div className="cycle-card-footer">
                  <div className="cycle-footer-left">
                    {isActive && (
                      <button
                        type="button"
                        className="cycle-action-btn btn-harvest-primary"
                        onClick={() => handleOpenHarvest(cycle)}
                      >
                        <ShieldCheckIcon size={16} />
                        <span>{t.completeHarvestBtn || "Confirm Harvest"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="cycle-action-btn btn-lifecycle-secondary"
                      onClick={() => handleOpenDetail(cycle)}
                    >
                      <span>{t.viewCycleDetailsBtn || "View Lifecycle"}</span>
                      <ChevronRightIcon size={14} />
                    </button>
                    {/* Next Crop Advisor button */}
                    <button
                      type="button"
                      className="cycle-action-btn btn-next-crop-advisor"
                      title={t.viewAdvisorBtn || "View Next Crop Advice"}
                      onClick={() => setAdvisorCycle(cycle)}
                    >
                      <span className="advisor-btn-icon">
                        <RefreshCwIcon size={18} strokeWidth={2.4} />
                      </span>
                      <span>{t.viewAdvisorBtn || "View Next Crop Advice"}</span>
                    </button>
                  </div>

                  <div className="cycle-footer-right">
                    <button
                      type="button"
                      className="cycle-icon-btn btn-edit"
                      title={t.editCycleBtn || "Edit Record"}
                      onClick={() => handleOpenEdit(cycle)}
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      type="button"
                      className="cycle-icon-btn btn-delete"
                      title={t.deleteCycleBtn || "Delete Record"}
                      onClick={() => handleOpenDelete(cycle)}
                    >
                      <TrashIcon size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: HARVEST CONFIRMATION                           */}
      {/* ======================================================== */}
      {harvestModalCycle && (
        <div className="history-modal-backdrop" onClick={() => setHarvestModalCycle(null)}>
          <div className="history-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon-badge">🚜</span>
                <div>
                  <h3 className="modal-title">{t.confirmHarvestTitle || "Record Crop Harvest"}</h3>
                  <p className="modal-subtitle">
                    {getCropDisplayName(harvestModalCycle.crop_name, language)} — {harvestModalCycle.plot_name}
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={() => setHarvestModalCycle(null)}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmHarvest} className="history-modal-form">
              {harvestError && (
                <div className="modal-error-banner">
                  <AlertTriangleIcon size={18} />
                  <span>{harvestError}</span>
                </div>
              )}

              <div className="form-field-group">
                <label className="form-label">{t.actualHarvestDateLabel || "Actual Harvest Date"} *</label>
                <input
                  type="date"
                  className="form-input"
                  required
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                />
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.actualYieldLabel || "Actual Harvest Yield (kg)"}</label>
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  placeholder={t.yieldKgPlaceholder || "e.g. 1850"}
                  value={harvestYield}
                  onChange={(e) => setHarvestYield(e.target.value)}
                />
                <span className="form-field-hint">Leave blank if yield weighing is pending.</span>
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.notesLabel || "Harvest Observations & Quality Notes"}</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder={t.notesPlaceholder || "e.g. Good pod filling, dry spell during 8th week, quality Grade-A."}
                  value={harvestNotes}
                  onChange={(e) => setHarvestNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setHarvestModalCycle(null)}
                >
                  {t.cancelAction || "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submittingHarvest}
                  className="modal-submit-btn"
                >
                  {submittingHarvest ? "Saving..." : (t.saveHarvestBtn || "Complete & Archive Harvest")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: LIFECYCLE TIMELINE DEEP DIVE                   */}
      {/* ======================================================== */}
      {selectedCycleForDetail && (
        <div className="history-modal-backdrop" onClick={() => setSelectedCycleForDetail(null)}>
          <div className="history-modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon-badge">
                  <CropIcon crop={selectedCycleForDetail.crop_name} size={36} />
                </span>
                <div>
                  <h3 className="modal-title">
                    {getCropDisplayName(selectedCycleForDetail.crop_name, language)} — {t.taskTimelineTitle || "Lifecycle & Timeline"}
                  </h3>
                  <p className="modal-subtitle">
                    {selectedCycleForDetail.plot_name} • {selectedCycleForDetail.season || "Kharif"} • {selectedCycleForDetail.sowing_date || "No sowing date"}
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={() => setSelectedCycleForDetail(null)}
              >
                <XIcon size={20} />
              </button>
            </div>

            <div className="lifecycle-modal-body">
              {loadingDetail ? (
                <div style={{ padding: "30px", textAlign: "center" }}>
                  <Skeleton width="100%" height="40px" style={{ marginBottom: "16px" }} />
                  <Skeleton width="100%" height="80px" style={{ marginBottom: "16px" }} />
                  <Skeleton width="100%" height="80px" />
                </div>
              ) : !cycleDetailData ? (
                <p style={{ textAlign: "center", padding: "20px" }}>No timeline tasks found for this cycle.</p>
              ) : (
                <div className="lifecycle-detail-content">
                  {/* Summary Bar inside modal */}
                  <div className="lifecycle-summary-bar">
                    <div className="summary-pill">
                      <span className="pill-lbl">{t.cropStage || "Stage"}:</span>
                      <span className="pill-val">{cycleDetailData.current_stage}</span>
                    </div>
                    <div className="summary-pill">
                      <span className="pill-lbl">{t.tasksCompletedLabel || "Progress"}:</span>
                      <span className="pill-val">{cycleDetailData.completed_tasks_count}/{cycleDetailData.total_tasks_count} ({cycleDetailData.task_progress_percentage}%)</span>
                    </div>
                    {cycleDetailData.days_since_sowing !== null && (
                      <div className="summary-pill">
                        <span className="pill-lbl">{t.daysSinceSowing || "Days in Field"}:</span>
                        <span className="pill-val">{cycleDetailData.days_since_sowing} {t.daysUnit || "days"}</span>
                      </div>
                    )}
                  </div>

                  {/* Tasks Timeline */}
                  <div className="timeline-tasks-list">
                    {cycleDetailData.tasks?.map((task, idx) => {
                      const isTaskDone = Boolean(task.completed);
                      const firstPendingTask = cycleDetailData.tasks?.find((t) => !t.completed);
                      const isTaskActive = !isTaskDone && (task.status === "Due" || task.status === "Needs Attention" || task.id === firstPendingTask?.id);
                      const sequenceNum = cycleDetailData.tasks?.findIndex((item) => item.id === task.id) + 1 || (idx + 1);

                      return (
                        <div key={task.id || idx} className={`timeline-task-row ${isTaskDone ? "task-row-done" : isTaskActive ? "task-row-active" : "task-row-upcoming"}`}>
                          <button
                            type="button"
                            className={`timeline-step-badge ${
                              isTaskDone
                                ? "step-completed"
                                : isTaskActive
                                ? "step-active"
                                : "step-upcoming"
                            }`}
                            onClick={() => handleToggleTaskInModal(task.id, isTaskDone)}
                            title={
                              isTaskDone
                                ? (language === "mr" ? "अपूर्ण म्हणून नोंदवा" : language === "hi" ? "अपूर्ण करें" : "Mark as pending")
                                : (language === "mr" ? "पूर्ण झाले म्हणून नोंदवा ✓" : language === "hi" ? "पूर्ण चिह्नित करें ✓" : "Mark as completed ✓")
                            }
                            aria-label={`Step ${sequenceNum}: ${task.task_name}`}
                          >
                            <span className="step-number-text">{sequenceNum}</span>
                          </button>

                          <div className="timeline-task-details">
                            <div className="task-header-line">
                              <span className="task-stage-tag">{task.stage}</span>
                              <span className="task-day-range">Day {task.start_day} to {task.end_day}</span>
                              {task.due_date && (
                                <span className="task-due-tag">📅 {task.due_date}</span>
                              )}
                              <span className={`task-status-pill status-${(task.status || "Upcoming").toLowerCase().replace(/\s+/g, "-")}`}>
                                {task.status}
                              </span>
                            </div>

                            <h4 className="task-title-text">{task.task_name}</h4>
                            <p className="task-desc-text">{task.description}</p>

                            {task.why_it_matters && (
                              <div className="task-why-box">
                                <span className="why-label">💡 Why:</span> {task.why_it_matters}
                              </div>
                            )}

                            {task.weather_warning && (
                              <div className="task-warning-box">
                                <span>⚠️ {task.weather_warning}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions-row">
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() => setSelectedCycleForDetail(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: EDIT CYCLE METADATA                            */}
      {/* ======================================================== */}
      {editModalCycle && (
        <div className="history-modal-backdrop" onClick={() => setEditModalCycle(null)}>
          <div className="history-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon-badge">✏️</span>
                <div>
                  <h3 className="modal-title">{t.editCycleTitle || "Edit Farming Cycle"}</h3>
                  <p className="modal-subtitle">Update dates, area, yield, or notes</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={() => setEditModalCycle(null)}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="history-modal-form">
              {editError && (
                <div className="modal-error-banner">
                  <AlertTriangleIcon size={18} />
                  <span>{editError}</span>
                </div>
              )}

              <div className="form-fields-grid-2">
                <div className="form-field-group">
                  <label className="form-label">{t.plotLabel || "Plot / Field Name"}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.plot_name}
                    onChange={(e) => setEditForm({ ...editForm, plot_name: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.currentCrop || "Crop Name"}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editForm.crop_name}
                    onChange={(e) => setEditForm({ ...editForm, crop_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-fields-grid-2">
                <div className="form-field-group">
                  <label className="form-label">{t.sowingDateLabel || "Sowing Date"}</label>
                  <input
                    type="date"
                    className="form-input"
                    value={editForm.sowing_date}
                    onChange={(e) => setEditForm({ ...editForm, sowing_date: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.actualHarvestDateLabel || "Actual Harvest Date"}</label>
                  <input
                    type="date"
                    className="form-input"
                    value={editForm.actual_harvest_date}
                    onChange={(e) => setEditForm({ ...editForm, actual_harvest_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-fields-grid-3">
                <div className="form-field-group">
                  <label className="form-label">{t.seasonLabel || "Season"}</label>
                  <select
                    className="form-input"
                    value={editForm.season}
                    onChange={(e) => setEditForm({ ...editForm, season: e.target.value })}
                  >
                    <option value="Kharif">Kharif</option>
                    <option value="Rabi">Rabi</option>
                    <option value="Zaid / Summer">Zaid / Summer</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.areaLabel || "Area (acres)"}</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={editForm.area}
                    onChange={(e) => setEditForm({ ...editForm, area: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.actualYieldLabel || "Actual Harvest Yield (kg)"}</label>
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  placeholder="e.g. 2100"
                  value={editForm.actual_yield_kg}
                  onChange={(e) => setEditForm({ ...editForm, actual_yield_kg: e.target.value })}
                />
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.notesLabel || "Notes & Field Observations"}</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                />
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setEditModalCycle(null)}
                >
                  {t.cancelAction || "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit}
                  className="modal-submit-btn"
                >
                  {submittingEdit ? "Saving..." : (t.saveChangesBtn || "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: DELETE CONFIRMATION DIALOG                      */}
      {/* ======================================================== */}
      {deleteModalCycle && (
        <div className="history-modal-backdrop" onClick={() => setDeleteModalCycle(null)}>
          <div className="history-modal-card modal-card-confirm" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-delete-icon">
              <TrashIcon size={28} color="#dc2626" />
            </div>
            <h3 className="confirm-delete-title">
              {t.deleteConfirmTitle || "Delete Crop History Record?"}
            </h3>
            <p className="confirm-delete-msg">
              {t.deleteConfirmMsg || "Are you sure you want to delete this farming cycle? All associated timeline tasks and historical records will be permanently removed. This action cannot be undone."}
            </p>
            <div className="confirm-delete-badge">
              <strong>{deleteModalCycle.crop_name}</strong> • {deleteModalCycle.plot_name} ({deleteModalCycle.sowing_date || "No date"})
            </div>

            <div className="modal-actions-row" style={{ marginTop: "20px" }}>
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() => setDeleteModalCycle(null)}
              >
                {t.cancelAction || "Cancel"}
              </button>
              <button
                type="button"
                disabled={submittingDelete}
                className="modal-danger-btn"
                onClick={handleConfirmDelete}
              >
                {submittingDelete ? "Deleting..." : (t.confirmDeleteAction || "Yes, Delete Record")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: ADD PAST CROP CYCLE                            */}
      {/* ======================================================== */}
      {showAddModal && (
        <div className="history-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="history-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <div className="modal-title-wrap">
                <span className="modal-icon-badge">📝</span>
                <div>
                  <h3 className="modal-title">{t.addNewCycleBtn || "Add Past Cycle"}</h3>
                  <p className="modal-subtitle">Log a past harvest to preserve historical farming records</p>
                </div>
              </div>
              <button 
                type="button" 
                className="modal-close-btn"
                onClick={() => setShowAddModal(false)}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveAddCycle} className="history-modal-form">
              {addError && (
                <div className="modal-error-banner">
                  <AlertTriangleIcon size={18} />
                  <span>{addError}</span>
                </div>
              )}

              <div className="form-fields-grid-2">
                <div className="form-field-group">
                  <label className="form-label">{t.currentCrop || "Crop"} *</label>
                  <select
                    className="form-input"
                    value={addForm.crop}
                    onChange={(e) => setAddForm({ ...addForm, crop: e.target.value })}
                  >
                    <option value="Soybean">Soybean (सोयाबीन)</option>
                    <option value="Cotton">Cotton (कापूस / कपास)</option>
                    <option value="Sugarcane">Sugarcane (ऊस / गन्ना)</option>
                    <option value="Rice">Rice / Paddy (भात / धान)</option>
                    <option value="Wheat">Wheat (गहू / गेहूं)</option>
                    <option value="Maize">Maize (मका / मक्का)</option>
                    <option value="Chickpea">Chickpea / Gram (हरभरा / चना)</option>
                    <option value="Groundnut">Groundnut (भुईमूग / मूंगफली)</option>
                    <option value="Tur">Tur / Arhar (तूर / अरहर)</option>
                    <option value="Onion">Onion (कांदा / प्याज)</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.plotLabel || "Plot / Field Name"}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={addForm.plotName}
                    onChange={(e) => setAddForm({ ...addForm, plotName: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-fields-grid-2">
                <div className="form-field-group">
                  <label className="form-label">{t.seasonLabel || "Season"}</label>
                  <select
                    className="form-input"
                    value={addForm.season}
                    onChange={(e) => setAddForm({ ...addForm, season: e.target.value })}
                  >
                    <option value="Kharif">Kharif</option>
                    <option value="Rabi">Rabi</option>
                    <option value="Zaid / Summer">Zaid / Summer</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.areaLabel || "Farm Area (acres)"}</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    value={addForm.area}
                    onChange={(e) => setAddForm({ ...addForm, area: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-fields-grid-2">
                <div className="form-field-group">
                  <label className="form-label">{t.sowingDateLabel || "Sowing Date"} *</label>
                  <input
                    type="date"
                    required
                    className="form-input"
                    value={addForm.sowingDate}
                    onChange={(e) => setAddForm({ ...addForm, sowingDate: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label className="form-label">{t.actualHarvestDateLabel || "Harvest Date"}</label>
                  <input
                    type="date"
                    className="form-input"
                    value={addForm.harvestDate}
                    onChange={(e) => setAddForm({ ...addForm, harvestDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.actualYieldLabel || "Harvest Yield (kg)"}</label>
                <input
                  type="number"
                  step="any"
                  className="form-input"
                  placeholder="e.g. 1950"
                  value={addForm.actualYieldKg}
                  onChange={(e) => setAddForm({ ...addForm, actualYieldKg: e.target.value })}
                />
              </div>

              <div className="form-field-group">
                <label className="form-label">{t.notesLabel || "Field Observations & Harvest Notes"}</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Optional notes regarding fertilizers, rainfall, or pest control during this cycle."
                  value={addForm.notes}
                  onChange={(e) => setAddForm({ ...addForm, notes: e.target.value })}
                />
              </div>

              <div className="modal-actions-row">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={() => setShowAddModal(false)}
                >
                  {t.cancelAction || "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={submittingAdd}
                  className="modal-submit-btn"
                >
                  {submittingAdd ? "Saving..." : "Save Past Cycle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 6: NEXT CROP & SOIL RECOVERY ADVISOR               */}
      {/* ======================================================== */}
      {advisorCycle && (
        <div
          className="history-modal-backdrop"
          onClick={() => setAdvisorCycle(null)}
          style={{ alignItems: "flex-start", paddingTop: "24px" }}
        >
          <div
            className="history-modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "520px", width: "100%", maxHeight: "90vh", overflowY: "auto" }}
          >
            {/* Close button row */}
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "12px 16px 0" }}>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setAdvisorCycle(null)}
                style={{ background: "transparent", border: "none", cursor: "pointer", fontSize: "20px" }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "0 16px 20px" }}>
              <NextCropAdvisorPanel
                farmerId={farmerId}
                journeyId={advisorCycle.id}
                language={language}
                onPlanCrop={(cropName, season) => {
                  setAdvisorCycle(null);
                  // Navigate to Crops tab so farmer can start a new journey
                  if (onNavigateToCrops) onNavigateToCrops(cropName, season);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
