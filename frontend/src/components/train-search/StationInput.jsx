import React, { useState, useEffect, useRef } from 'react';
import axiosInstance from '../../utils/axios';
import { Input, Spinner } from '../ui';

const StationInput = ({
  value,
  onChange,
  placeholder,
  className = '',
  icon = 'origin',
  onStationSelect,
}) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const suggestionRef = useRef(null);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    setInputValue(value || '');
  }, [value]);

  const allStations = suggestions.flatMap((cityData) =>
    cityData.stations.map((s) => ({ ...s, city: cityData.city }))
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target)) {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (cityName) => {
    if (!cityName.trim() || cityName.length < 1) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setLoading(true);
    try {
      const response = await axiosInstance.get(
        `/api/stations/suggestions?city=${encodeURIComponent(cityName)}`
      );
      if (response.data.status && response.data.data.suggestions) {
        setSuggestions(response.data.data.suggestions);
        setShowSuggestions(true);
        setHighlightedIndex(-1);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Error fetching station suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!newValue.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      onChange('');
      if (onStationSelect) onStationSelect('', '');
      return;
    }

    debounceRef.current = setTimeout(() => fetchSuggestions(newValue), 150);
    onChange(newValue);
  };

  const handleClear = () => {
    setInputValue('');
    setSuggestions([]);
    setShowSuggestions(false);
    onChange('');
    if (onStationSelect) onStationSelect('', '');
    inputRef.current?.focus();
  };

  const handleStationSelect = (stationName, stationCode, cityName, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const displayText = `${stationName} (${stationCode})`;
    setInputValue(displayText);
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    onChange(stationCode);
    if (onStationSelect) onStationSelect(stationCode, stationName, cityName);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || allStations.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.min(i + 1, allStations.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      const s = allStations[highlightedIndex];
      handleStationSelect(s.stationName, s.stationCode, s.city);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    }
  };

  const handleFocus = () => {
    if (suggestions.length > 0) setShowSuggestions(true);
    if (inputValue.trim() && inputValue.length >= 1) fetchSuggestions(inputValue);
  };

  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
      setHighlightedIndex(-1);
    }, 250);
  };

  const OriginIcon = () => (
    <span className="flex items-center justify-center w-4 h-4">
      <span className="w-2.5 h-2.5 rounded-full bg-primary-600 ring-4 ring-primary-100" />
    </span>
  );

  const DestinationIcon = () => (
    <svg className="w-4 h-4 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const hasSuggestions = showSuggestions && suggestions.length > 0;
  const isEmpty = showSuggestions && suggestions.length === 0 && !loading && inputValue.trim().length >= 1;
  let globalIndex = 0;

  return (
    <div className="relative" ref={suggestionRef}>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10">
          {icon === 'origin' ? <OriginIcon /> : <DestinationIcon />}
        </div>
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`!pl-10 ${loading || inputValue ? '!pr-9' : ''} ${className}`}
          autoComplete="off"
          autoCapitalize="words"
          autoCorrect="off"
          spellCheck="false"
          inputMode="text"
          role="combobox"
          aria-expanded={showSuggestions}
          aria-autocomplete="list"
        />
        {loading ? (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Spinner size="sm" />
          </div>
        ) : inputValue ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear station"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        ) : null}
      </div>

      {/* Suggestions dropdown */}
      {hasSuggestions && (
        <div
          className="absolute z-[9999] w-full mt-2 bg-white border border-surface-200/90 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-down"
          role="listbox"
        >
          <div className="px-3.5 py-2 border-b border-surface-100 bg-surface-50/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <svg className="w-3.5 h-3.5 text-surface-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="text-xs text-surface-500 truncate">
                Stations for &ldquo;<span className="text-surface-800 font-semibold">{inputValue}</span>&rdquo;
              </span>
            </div>
            <span className="text-[10px] font-medium text-surface-400 hidden sm:inline">↑↓ to navigate</span>
          </div>

          <div className="max-h-64 overflow-y-auto py-1">
            {suggestions.map((cityData, cityIndex) => {
              const cityHasMultiple = cityData.stations.length > 1;
              return (
                <div key={cityIndex}>
                  {(cityHasMultiple || suggestions.length > 1) && (
                    <div className="px-3.5 pt-2 pb-1 flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-surface-400">
                        {cityData.city}
                      </span>
                    </div>
                  )}
                  {cityData.stations.map((station, stationIndex) => {
                    const currentIndex = globalIndex++;
                    const isHighlighted = currentIndex === highlightedIndex;
                    return (
                      <div
                        key={`${cityIndex}-${stationIndex}`}
                        role="option"
                        aria-selected={isHighlighted}
                        className={`mx-1.5 px-2.5 py-2 rounded-xl cursor-pointer transition-colors duration-100 flex items-center justify-between group ${
                          isHighlighted ? 'bg-primary-50' : 'hover:bg-surface-50'
                        }`}
                        onMouseDown={(e) => handleStationSelect(station.stationName, station.stationCode, cityData.city, e)}
                        onTouchStart={(e) => handleStationSelect(station.stationName, station.stationCode, cityData.city, e)}
                        onMouseEnter={() => setHighlightedIndex(currentIndex)}
                        style={{ minHeight: '40px' }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`p-1.5 rounded-lg flex-shrink-0 transition-colors ${
                              isHighlighted
                                ? 'bg-primary-100 text-primary-600'
                                : 'bg-surface-100 text-surface-500 group-hover:bg-surface-200/70'
                            }`}
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3z" />
                            </svg>
                          </div>
                          <span className="text-sm font-medium text-surface-800 truncate">{station.stationName}</span>
                        </div>
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md flex-shrink-0 ml-2 ${
                            isHighlighted
                              ? 'bg-primary-600 text-white'
                              : 'bg-surface-100 text-surface-600'
                          }`}
                        >
                          {station.stationCode}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {isEmpty && (
        <div className="absolute z-[9999] w-full mt-2 bg-white border border-surface-200 rounded-2xl shadow-xl">
          <div className="px-4 py-5 text-center">
            <div className="w-9 h-9 bg-surface-100 rounded-xl flex items-center justify-center mx-auto mb-2">
              <svg className="w-4 h-4 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-surface-700">No stations found</p>
            <p className="text-xs text-surface-400 mt-0.5">Try another city or station code</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default StationInput;
