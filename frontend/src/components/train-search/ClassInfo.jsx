import React from 'react';

const getAvailabilityStyle = (availability) => {
  if (!availability) return { text: 'text-surface-500', bg: 'bg-surface-100', dot: 'bg-surface-400' };
  if (availability.includes('AVL')) return { text: 'text-accent-700', bg: 'bg-accent-50', dot: 'bg-accent-500' };
  if (availability.includes('WL')) return { text: 'text-red-700', bg: 'bg-red-50', dot: 'bg-red-500' };
  if (availability.includes('REGRET') || availability.includes('GNWL')) return { text: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500' };
  return { text: 'text-surface-600', bg: 'bg-surface-100', dot: 'bg-surface-400' };
};

const ClassInfo = ({ train, selectedClass, onClassSelect }) => {
  return (
    <div>
      {train.classesInfo && train.classesInfo.length > 0 ? (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1">
          {train.classesInfo.map((classInfo) => (
            <ClassCard
              key={classInfo.class}
              classInfo={classInfo}
              isSelected={selectedClass === classInfo.class}
              onSelect={() => onClassSelect(classInfo.class)}
            />
          ))}
        </div>
      ) : (
        <LegacyClassDisplay
          train={train}
          selectedClass={selectedClass}
          onClassSelect={onClassSelect}
        />
      )}
    </div>
  );
};

const ClassCard = ({ classInfo, isSelected, onSelect }) => {
  const avStyle = getAvailabilityStyle(classInfo.availability);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`snap-start rounded-xl px-3.5 py-2.5 min-w-[100px] flex-shrink-0 transition-all duration-150 border text-left ${
        isSelected
          ? 'border-primary-500 bg-primary-50/70 ring-2 ring-primary-500/15 shadow-xs'
          : 'border-surface-200 bg-white hover:border-primary-300 hover:bg-surface-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span
          className={`font-bold text-xs font-mono px-1.5 py-0.5 rounded-md ${
            isSelected ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-800'
          }`}
        >
          {classInfo.class}
        </span>
        {classInfo.fare && (
          <span className="text-xs font-bold text-surface-900 font-mono tabular-nums">
            ₹{classInfo.fare}
          </span>
        )}
      </div>

      <div className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md w-full ${avStyle.bg}`}>
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${avStyle.dot}`} />
        <span className={`text-[10px] font-semibold truncate ${avStyle.text}`}>
          {classInfo.availability || 'Check'}
        </span>
      </div>

      {classInfo.prediction && (
        <div className="mt-1 text-[10px] text-primary-600 font-semibold">
          {classInfo.predictionPercentage ? `${classInfo.predictionPercentage}% chance` : classInfo.prediction}
        </div>
      )}
    </button>
  );
};

const LegacyClassDisplay = ({ train, selectedClass, onClassSelect }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {(train.availableClasses || train.class_type || []).map((cls) => (
        <button
          type="button"
          key={cls}
          onClick={() => onClassSelect(cls)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition-all duration-150 border min-h-[38px] ${
            selectedClass === cls
              ? 'bg-primary-600 text-white border-primary-600 shadow-xs'
              : 'bg-white text-surface-700 border-surface-200 hover:border-primary-300 hover:bg-primary-50'
          }`}
        >
          {cls}
        </button>
      ))}
    </div>
  );
};

export default ClassInfo;
