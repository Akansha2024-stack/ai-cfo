import React, { useState, useEffect } from 'react';
import { Sparkles, X, ChevronRight } from 'lucide-react';

const tips = [
  { emoji: "💡", text: "Your GST return GSTR-3B is due on 20th June. File early to avoid ₹50/day penalty." },
  { emoji: "📈", text: "Revenue is up 18.5% this month — consider reinvesting surplus into FDs or mutual funds for tax efficiency." },
  { emoji: "🔍", text: "3 transactions from last week are missing GST HSN codes. Update them before the next filing cycle." },
  { emoji: "⚡", text: "TDS deductions for May are pending. File Form 24Q before the 7th to avoid interest charges." },
  { emoji: "📊", text: "Your cash flow ratio is 1.8x — well above the healthy threshold of 1.2x. Great position!" },
  { emoji: "🛡️", text: "Maintain 3 months of operating expenses as a cash reserve for business stability." },
];

export default function AITipBanner() {
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * tips.length));
  const [dismissed, setDismissed] = useState(false);
  const [animating, setAnimating] = useState(false);

  if (dismissed) return null;
  const tip = tips[tipIndex];

  const nextTip = () => {
    setAnimating(true);
    setTimeout(() => {
      setTipIndex((tipIndex + 1) % tips.length);
      setAnimating(false);
    }, 150);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-200/50"
      style={{ background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 50%, #fdf4ff 100%)' }}
    >
      {/* decorative circles */}
      <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-violet-400/10 blur-2xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute left-20 bottom-0 w-24 h-24 rounded-full bg-indigo-400/10 blur-2xl translate-y-1/2 pointer-events-none" />

      <div className="relative flex items-center gap-4 px-5 py-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/30">
          <Sparkles className="w-4.5 h-4.5 text-white w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.18em] mb-0.5">AI CFO Insight</p>
          <p className={`text-sm text-indigo-950/80 font-medium transition-opacity duration-150 ${animating ? 'opacity-0' : 'opacity-100'}`}>
            <span className="mr-1">{tip.emoji}</span>{tip.text}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={nextTip}
            className="flex items-center gap-1 text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 bg-white/60 hover:bg-white/90 border border-indigo-200/60 px-2.5 py-1.5 rounded-lg transition-all"
          >
            Next <ChevronRight className="w-3 h-3" />
          </button>
          <button
            onClick={() => setDismissed(true)}
            className="p-1.5 rounded-lg hover:bg-indigo-100/70 text-indigo-400/60 hover:text-indigo-500 transition-colors ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-1 px-5 pb-3 pt-0">
        {tips.map((_, i) => (
          <button key={i} onClick={() => setTipIndex(i)}
            className={`h-1 rounded-full transition-all duration-300 ${i === tipIndex ? 'w-4 bg-indigo-500' : 'w-1.5 bg-indigo-300/50 hover:bg-indigo-300'}`}
          />
        ))}
      </div>
    </div>
  );
}