import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StationInput from "./StationInput";
import { useTrainContext } from "../../context/Context";
import useMediaQuery from "../../utils/useMediaQuery";
import { Alert, Button, IconButton, Input } from "../ui";

const POPULAR_ROUTES = [
  { fromName: "NEW DELHI", fromCode: "NDLS", toName: "MUMBAI CENTRAL", toCode: "MMCT", label: "NDLS → MMCT" },
  { fromName: "BANGALORE CITY", fromCode: "SBC", toName: "CHENNAI CENTRAL", toCode: "MAS", label: "SBC → MAS" },
  { fromName: "PUNE JN.", fromCode: "PUNE", toName: "CHHATRAPATI SHIVAJI MAHARAJ (T)", toCode: "CSMT", label: "PUNE → CSMT" },
];

const SearchForm = ({ inline = false }) => {
  const navigate = useNavigate();
  const {
    toStation,
    setToStation,
    fromStation,
    setFromStation,
    toStationCode,
    setToStationCode,
    fromStationCode,
    setFromStationCode,
    selectedDate,
    setSelectedDate,
    searchTrains,
    findBuddies,
    loading,
    trainLoading,
    buddyLoading,
    error,
    setError,
    showTrainResults,
    toggleView,
    trains,
    searchInitiated,
    setSearchInitiated,
    suggestions,
  } = useTrainContext();

  const hasSearchResults = (showTrainResults && trains.length > 0) || suggestions;
  const [isFormCollapsed, setIsFormCollapsed] = useState(false);
  const isSmallScreen = useMediaQuery("(max-width: 1023px)");

  useEffect(() => {
    if (searchInitiated && isSmallScreen) {
      setIsFormCollapsed(true);
    } else if (!searchInitiated) {
      setIsFormCollapsed(false);
    }
  }, [searchInitiated, isSmallScreen]);

  const handleSearchTrains = async (e) => {
    e.preventDefault();
    toggleView("trains");
    const success = await searchTrains();
    if (success) navigate("/results");
  };

  const handleFindBuddy = async (e) => {
    e.preventDefault();
    toggleView("buddies");
    const success = await findBuddies();
    if (success) navigate("/results");
  };

  const handleSwapStations = () => {
    const tempStation = fromStation;
    const tempCode = fromStationCode;
    setFromStation(toStation);
    setFromStationCode(toStationCode);
    setToStation(tempStation);
    setToStationCode(tempCode);
  };

  const applyQuickRoute = (route) => {
    setFromStation(`${route.fromName} (${route.fromCode})`);
    setFromStationCode(route.fromCode);
    setToStation(`${route.toName} (${route.toCode})`);
    setToStationCode(route.toCode);
    if (!selectedDate) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setSelectedDate(tomorrow.toISOString().split("T")[0]);
    }
    setError(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  // ── Inline (landing page) rendering ──────────────────────────
  if (inline) {
    return (
      <div className="w-full">
        <div className="bg-white rounded-2xl border border-surface-200/90 shadow-elevated p-5 sm:p-6">
          <form className="space-y-4" onSubmit={handleSearchTrains}>
            {/* From & To with floating Swap button */}
            <div className="relative space-y-3">
              <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">
                  From Station
                </label>
                <StationInput
                  value={fromStation}
                  onChange={setFromStation}
                  onStationSelect={(code, name) => {
                    setFromStationCode(code);
                    setFromStation(name ? `${name} (${code})` : "");
                    setError(null);
                  }}
                  placeholder="City or boarding station (e.g. New Delhi)"
                  icon="origin"
                  className="!py-3"
                />
              </div>

              <div className="relative flex items-center justify-center -my-1 z-10">
                <div className="absolute inset-x-0 top-1/2 h-px bg-surface-100" />
                <button
                  type="button"
                  onClick={handleSwapStations}
                  aria-label="Swap stations"
                  title="Swap stations"
                  className="relative flex items-center justify-center w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-white border border-surface-200 shadow-xs text-surface-500 hover:text-primary-600 hover:border-primary-300 hover:bg-primary-50 transition-all duration-150"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                  </svg>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">
                  To Station
                </label>
                <StationInput
                  value={toStation}
                  onChange={setToStation}
                  onStationSelect={(code, name) => {
                    setToStationCode(code);
                    setToStation(name ? `${name} (${code})` : "");
                    setError(null);
                  }}
                  placeholder="City or destination station (e.g. Mumbai)"
                  icon="destination"
                  className="!py-3"
                />
              </div>
            </div>

            {/* Journey Date */}
            <div>
              <label className="block text-xs font-semibold text-surface-600 uppercase tracking-wider mb-1.5">
                Journey Date
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <svg className="w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <Input
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="!pl-10 !py-3"
                  value={selectedDate}
                  type="date"
                />
              </div>
            </div>

            {/* Primary CTA Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                onClick={handleSearchTrains}
                className="!py-3 w-full shadow-glow"
                type="button"
                loading={trainLoading}
                disabled={loading}
              >
                {trainLoading ? (
                  "Searching…"
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Search Trains
                  </>
                )}
              </Button>
              <Button
                onClick={handleFindBuddy}
                variant="accent"
                className="!py-3 w-full"
                type="button"
                loading={buddyLoading}
                disabled={loading}
              >
                {buddyLoading ? (
                  "Finding…"
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Find Buddies
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Popular corridors */}
          <div className="mt-4 pt-4 border-t border-surface-100 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            <span className="text-[11px] font-semibold text-surface-400 uppercase tracking-wider flex-shrink-0">Popular:</span>
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() => applyQuickRoute(route)}
                className="px-3 py-2 flex-shrink-0 rounded-lg bg-surface-50 hover:bg-primary-50 border border-surface-200 hover:border-primary-200 text-[11px] font-mono font-semibold text-surface-600 hover:text-primary-700 transition-colors"
              >
                {route.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Alert variant="error" className="mt-3" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
      </div>
    );
  }

  // ── Results page sticky/inline search bar ────────────────────
  const shouldShowCollapsedBar = searchInitiated && isSmallScreen;

  if (shouldShowCollapsedBar && isFormCollapsed) {
    return (
      <div className="mb-5">
        <button
          onClick={() => {
            setIsFormCollapsed(false);
            setSearchInitiated(false);
          }}
          className="w-full bg-white rounded-2xl shadow-card border border-surface-200/80 hover:shadow-md transition-all flex items-center justify-between group overflow-hidden"
        >
          <div className="flex items-center flex-1 min-w-0">
            <div className="p-3.5 pl-4 flex-shrink-0">
              <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <div className="h-8 w-px bg-surface-200 flex-shrink-0" />
            <div className="px-3.5 py-3 text-left min-w-0 flex-1">
              <div className="font-semibold text-sm text-surface-900 truncate">
                {fromStationCode && toStationCode
                  ? `${fromStationCode} → ${toStationCode}`
                  : fromStation && toStation
                    ? `${fromStation} → ${toStation}`
                    : "Modify Train Search"}
              </div>
              {selectedDate && (
                <div className="text-xs text-surface-500">{formatDate(selectedDate)}</div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-4 flex-shrink-0">
            <span className="text-xs text-primary-600 font-semibold">Edit</span>
            <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </button>

        {error && (
          <Alert variant="error" className="mt-2.5" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
      </div>
    );
  }

  return (
    <div className="mb-6">
      {shouldShowCollapsedBar && !isFormCollapsed && (
        <div className="flex justify-end mb-2">
          <IconButton
            label="Collapse search form"
            variant="outline"
            size="sm"
            onClick={() => setIsFormCollapsed(true)}
            className="text-surface-500"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
          </IconButton>
        </div>
      )}

      <form
        className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-elevated border border-surface-200/80 p-3.5 sm:p-4"
        onSubmit={handleSearchTrains}
      >
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          {/* Station inputs + swap */}
          <div className="flex flex-col md:flex-row gap-2.5 w-full lg:flex-1 items-stretch md:items-center">
            <div className="flex-1 min-w-0">
              <StationInput
                value={fromStation}
                onChange={setFromStation}
                onStationSelect={(code, name) => {
                  setFromStationCode(code);
                  setFromStation(name ? `${name} (${code})` : "");
                  setError(null);
                }}
                placeholder="Boarding station"
                icon="origin"
                className="!py-2.5"
              />
            </div>

            <div className="flex items-center justify-center flex-shrink-0">
              <IconButton
                label="Swap stations"
                variant="outline"
                onClick={handleSwapStations}
                className="bg-surface-50 border-surface-200 rounded-xl hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600 text-surface-500 group"
              >
                <svg
                  className="w-4 h-4 rotate-90 md:rotate-0 group-hover:scale-110 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </IconButton>
            </div>

            <div className="flex-1 min-w-0">
              <StationInput
                value={toStation}
                onChange={setToStation}
                onStationSelect={(code, name) => {
                  setToStationCode(code);
                  setToStation(name ? `${name} (${code})` : "");
                  setError(null);
                }}
                placeholder="Destination station"
                icon="destination"
                className="!py-2.5"
              />
            </div>
          </div>

          {/* Date input */}
          <div className="flex-shrink-0 lg:w-44">
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                <svg className="w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <Input
                onChange={(e) => setSelectedDate(e.target.value)}
                className="!pl-9 !py-2.5"
                value={selectedDate}
                type="date"
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
            <Button
              onClick={handleSearchTrains}
              className="!py-2.5 !px-4 w-full sm:w-auto whitespace-nowrap"
              type="button"
              loading={trainLoading}
              disabled={loading}
            >
              {trainLoading ? (
                "Searching…"
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Trains
                </>
              )}
            </Button>

            <Button
              onClick={handleFindBuddy}
              variant="accent"
              className="!py-2.5 !px-4 w-full sm:w-auto whitespace-nowrap"
              type="button"
              loading={buddyLoading}
              disabled={loading}
            >
              {buddyLoading ? (
                "Finding…"
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Buddies
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      {error && (
        <Alert variant="error" className="mt-3" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
    </div>
  );
};

export default SearchForm;
