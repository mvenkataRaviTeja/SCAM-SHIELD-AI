
import React from 'react';
import { RiskLevel } from '../types';

interface RiskMeterProps {
  level: RiskLevel;
  score: number;
}

const RiskMeter: React.FC<RiskMeterProps> = ({ level, score }) => {
  const getColor = () => {
    switch (level) {
      case RiskLevel.HIGH: return 'text-rose-600 stroke-rose-600';
      case RiskLevel.MEDIUM: return 'text-amber-500 stroke-amber-500';
      case RiskLevel.LOW: return 'text-emerald-500 stroke-emerald-500';
      default: return 'text-slate-400 stroke-slate-400';
    }
  };

  const getBgColor = () => {
    switch (level) {
      case RiskLevel.HIGH: return 'bg-rose-50';
      case RiskLevel.MEDIUM: return 'bg-amber-50';
      case RiskLevel.LOW: return 'bg-emerald-50';
      default: return 'bg-slate-50';
    }
  };

  // SVG Gauge calculations
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={`flex flex-col items-center p-6 rounded-3xl ${getBgColor()} transition-colors duration-500 border border-white shadow-inner`}>
      <div className="relative w-32 h-32">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            className="text-slate-200/50"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={`${getColor()} transition-all duration-1000 ease-out shadow-sm`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black text-slate-800">{score}%</span>
          <span className="text-[9px] uppercase font-black text-slate-400 tracking-tighter">Certainty</span>
        </div>
      </div>
      <div className={`mt-4 text-sm font-black uppercase tracking-widest ${getColor()}`}>
        {level} RISK LEVEL
      </div>
    </div>
  );
};

export default RiskMeter;
