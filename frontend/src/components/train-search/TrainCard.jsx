import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axios";
import { getErrorMessage } from "../../utils/getErrorMessage";
import ClassInfo from "./ClassInfo";
import { Alert, Badge, Button } from "../ui";

const TrainCard = ({ train }) => {
  const [isListing, setIsListing] = useState(false);
  const [listingError, setListingError] = useState(null);
  const [listingSuccess, setListingSuccess] = useState(false);
  const [isListed, setIsListed] = useState(false);
  const [unlistSuccess, setUnlistSuccess] = useState(false);
  const [selectedClass, setSelectedClass] = useState("");

  useEffect(() => {
    const checkUserListing = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await axiosInstance.get("/api/users/me");

        if (response.data.success) {
          const travelStatus = response.data.user.travelStatus;
          if (
            travelStatus &&
            travelStatus.isActive &&
            travelStatus.boardingStation === (train.fromStation?.code || train.from) &&
            travelStatus.destinationStation === (train.toStation?.code || train.to) &&
            travelStatus.trainNumber === (train.trainNumber || train.train_number)
          ) {
            let trainDate;
            if (train.train_date) {
              const dateParts = train.train_date.split("-");
              if (dateParts.length === 3) {
                trainDate = new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`);
              } else {
                trainDate = new Date(train.train_date);
              }
            } else {
              trainDate = new Date();
            }

            const userDate = new Date(travelStatus.travelDate);

            if (trainDate.toDateString() === userDate.toDateString()) {
              setIsListed(true);
              setListingSuccess(true);
              if (travelStatus.preferredClass) {
                setSelectedClass(travelStatus.preferredClass);
              }
            }
          }
        }
      } catch (error) {
        console.error("Error checking user listing:", error);
      }
    };

    checkUserListing();
  }, [train]);

  const handleClassSelect = (classType) => {
    setSelectedClass(classType);
    setListingError(null);
  };

  const handleListYourself = async () => {
    if (isListed) {
      await performListingAction();
      return;
    }

    if (!selectedClass) {
      setListingError("Please select a travel class before listing yourself");
      return;
    }

    await performListingAction();
  };

  const trainName = train.trainName || train.train_name;
  const trainNumber = train.trainNumber || train.train_number;
  const fromCode = train.fromStation?.code || train.from;
  const fromName = train.fromStation?.name || train.from_station_name;
  const toCode = train.toStation?.code || train.to;
  const toName = train.toStation?.name || train.to_station_name;
  const departure = train.departureTime || train.from_std;
  const arrival = train.arrivalTime || train.to_sta;

  const performListingAction = async () => {
    setIsListing(true);
    setListingError(null);
    setUnlistSuccess(false);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setListingError("Please sign in to list yourself on this train");
        setIsListing(false);
        return;
      }

      if (isListed) {
        const travelStatusData = {
          boardingStation: "",
          destinationStation: "",
          travelDate: null,
          trainNumber: "",
          preferredClass: "",
          isActive: false,
        };

        const response = await axiosInstance.put("/api/users/travel-status", travelStatusData);
        if (response.data.success) {
          setIsListed(false);
          setListingSuccess(false);
          setUnlistSuccess(true);
          setTimeout(() => setUnlistSuccess(false), 3000);
        } else {
          setListingError("Failed to unlist from this train");
        }
      } else {
        let trainDate;
        try {
          if (train.train_date) {
            const dateParts = train.train_date.split("-");
            if (dateParts.length === 3) {
              trainDate = new Date(`${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`);
            } else {
              trainDate = new Date(train.train_date);
            }
          } else {
            trainDate = new Date();
          }
        } catch (error) {
          console.error("Error parsing train date:", error);
          trainDate = new Date();
        }

        const travelStatusData = {
          boardingStation: fromCode,
          boardingStationName: fromName || "",
          destinationStation: toCode,
          destinationStationName: toName || "",
          travelDate: trainDate.toISOString(),
          trainNumber: trainNumber,
          trainName: trainName || "",
          preferredClass: selectedClass,
          isActive: true,
        };

        const response = await axiosInstance.put("/api/users/travel-status", travelStatusData);
        if (response.data.success) {
          setIsListed(true);
          setListingSuccess(true);
        } else {
          setListingError("Failed to list yourself on this train");
        }
      }
    } catch (error) {
      console.error("Error updating travel status:", error);
      setListingError(getErrorMessage(error));
    } finally {
      setIsListing(false);
    }
  };

  const durationText = train.duration
    ? `${Math.floor(train.duration / 60)}h ${train.duration % 60}m`
    : null;

  return (
    <li
      className={`bg-white w-full rounded-2xl border shadow-card hover:shadow-elevated transition-all duration-200 overflow-hidden animate-fade-in ${
        isListed && listingSuccess ? "border-accent-300 ring-1 ring-accent-500/15" : "border-surface-200/80 hover:border-surface-300"
      }`}
    >
      {isListed && listingSuccess && (
        <div className="h-1 bg-gradient-to-r from-accent-400 via-accent-500 to-emerald-500" />
      )}

      <div className="p-4 sm:p-5">
        {/* Header: Train name, number, badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="px-2 py-0.5 rounded-md bg-surface-100 border border-surface-200 text-xs font-mono font-bold text-surface-700 flex-shrink-0">
              #{trainNumber}
            </span>
            <h3 className="text-base font-bold text-surface-900 truncate font-display">{trainName}</h3>
            {isListed && listingSuccess && (
              <Badge variant="accent" size="sm" dot className="flex-shrink-0">
                Listed
              </Badge>
            )}
          </div>
          {train.train_date && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-primary-50 border border-primary-100 rounded-lg text-xs font-semibold text-primary-700 flex-shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {train.train_date}
            </span>
          )}
        </div>

        {/* Route timeline */}
        <div className="flex items-center gap-2 sm:gap-3 bg-surface-50/90 border border-surface-100 rounded-xl px-3 sm:px-4 py-3 mb-3.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-surface-900 font-mono tabular-nums">
                {departure || "—"}
              </span>
              <span className="text-[11px] sm:text-xs font-bold font-mono uppercase px-1.5 py-0.5 rounded bg-white border border-surface-200 text-primary-700">
                {fromCode}
              </span>
            </div>
            <p className="text-xs text-surface-500 truncate mt-1">{fromName}</p>
          </div>

          <div className="flex flex-col items-center gap-1 flex-shrink-0 px-1 sm:px-4">
            {durationText && (
              <span className="text-[10px] sm:text-[11px] font-semibold text-surface-500 whitespace-nowrap">
                {durationText}
              </span>
            )}
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              <div className="w-8 sm:w-20 h-px bg-gradient-to-r from-primary-400 via-indigo-400 to-accent-500" />
              <svg className="w-3 h-3 text-accent-600 -ml-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            {train.distance && (
              <span className="text-[10px] font-mono text-surface-400">{train.distance} km</span>
            )}
          </div>

          <div className="flex-1 min-w-0 text-right">
            <div className="flex items-baseline justify-end gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-[11px] sm:text-xs font-bold font-mono uppercase px-1.5 py-0.5 rounded bg-white border border-surface-200 text-accent-700">
                {toCode}
              </span>
              <span className="text-base sm:text-lg font-bold text-surface-900 font-mono tabular-nums">
                {arrival || "—"}
              </span>
            </div>
            <p className="text-xs text-surface-500 truncate mt-1">{toName}</p>
          </div>
        </div>

        {/* Class selection */}
        <div className="mb-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-surface-400">
              Select Coach Class
            </span>
          </div>
          <ClassInfo
            train={train}
            selectedClass={selectedClass}
            onClassSelect={handleClassSelect}
          />
        </div>

        {/* Action row */}
        {isListed && listingSuccess ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-surface-100">
            <div className="flex items-center gap-2 px-3 py-2 bg-accent-50 border border-accent-200 rounded-xl flex-1 min-w-0">
              <svg className="w-4 h-4 text-accent-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs text-accent-800 font-medium truncate">
                You are listed on this train · <span className="font-bold font-mono">{selectedClass}</span>
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              loading={isListing}
              onClick={handleListYourself}
              className="w-full sm:w-auto flex-shrink-0 !text-red-600 !border-red-200 hover:!bg-red-50"
            >
              {isListing ? "Unlisting…" : "Unlist"}
            </Button>
          </div>
        ) : unlistSuccess ? (
          <Alert variant="info" className="py-2 px-3 text-xs justify-center">
            Unlisted from this train successfully
          </Alert>
        ) : selectedClass ? (
          <Button
            variant="primary"
            size="sm"
            loading={isListing}
            onClick={handleListYourself}
            className="w-full !py-2.5"
          >
            {isListing ? (
              "Listing you on this train…"
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                List Yourself for {selectedClass}
              </>
            )}
          </Button>
        ) : (
          <div className="pt-2 border-t border-surface-100 text-center">
            <p className="text-xs text-surface-400">Select a coach class above to list yourself as a travel buddy</p>
          </div>
        )}

        {listingError && (
          <Alert variant="error" className="mt-2.5 py-2 px-3 text-xs" onClose={() => setListingError(null)}>
            {listingError}
          </Alert>
        )}
      </div>
    </li>
  );
};

export default TrainCard;
