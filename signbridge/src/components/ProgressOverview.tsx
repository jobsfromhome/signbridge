import React, { useState } from 'react';
import { Check, CheckCircle2, Circle, RotateCcw } from 'lucide-react';
import { ASL_ALPHABET, SignCategory } from '../data/aslAlphabet';
import { MasteryStatus, QuizAttemptRecord } from '../hooks/useLearningProgress';

interface ProgressOverviewProps {
  stats: {
    total: number;
    masteredCount: number;
    practicedCount: number;
    notStartedCount: number;
    completionPercent: number;
  };
  getLetterStatus: (letter: string) => MasteryStatus;
  onSelectLetter: (letter: string) => void;
  quizHistory: QuizAttemptRecord[];
  onResetProgress: () => void;
}

const CATEGORY_ORDER: SignCategory[] = [
  'Fist & Closed',
  'Open & Extended',
  'Pinch & Curved',
  'Motion Sign',
];

export const ProgressOverview: React.FC<ProgressOverviewProps> = ({
  stats,
  getLetterStatus,
  onSelectLetter,
  quizHistory,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const nextUnlearned =
    ASL_ALPHABET.find((item) => getLetterStatus(item.letter) === 'not_started') ??
    ASL_ALPHABET.find((item) => getLetterStatus(item.letter) !== 'mastered') ??
    ASL_ALPHABET[0];

  return (
    <section id="my-progress" className="space-y-8 border-t border-slate-200 pt-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Learning Progress Tracker
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            All progress is saved automatically in your browser so you can pick up right where you
            left off—no account required.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={() => {
              onSelectLetter(nextUnlearned.letter);
              document
                .getElementById('learn-alphabet')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap"
          >
            Practice Next: Letter {nextUnlearned.letter}
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Summary Metric Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Overall Completion</p>
          <p className="text-3xl font-display font-bold tabular-nums text-slate-900">
            {stats.completionPercent}%
          </p>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden pt-0">
            <div
              className="h-full bg-[#1D4ED8] transition-all"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Mastered Signs</p>
          <p className="text-3xl font-display font-bold tabular-nums text-emerald-700">
            {stats.masteredCount}
            <span className="text-base font-normal text-slate-400"> / {stats.total}</span>
          </p>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verified in study or quiz</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">In Practice</p>
          <p className="text-3xl font-display font-bold tabular-nums text-[#1D4ED8]">
            {stats.practicedCount}
            <span className="text-base font-normal text-slate-400"> / {stats.total}</span>
          </p>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />
            <span>Reviewed handshapes</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500">Remaining</p>
          <p className="text-3xl font-display font-bold tabular-nums text-slate-900">
            {stats.notStartedCount}
            <span className="text-base font-normal text-slate-400"> / {stats.total}</span>
          </p>
          <p className="text-xs text-slate-500 flex items-center gap-1">
            <Circle className="w-3.5 h-3.5 text-slate-400" />
            <span>Not started yet</span>
          </p>
        </div>
      </div>

      {/* Category Breakdown & Recent Assessment History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Category Mastery Matrix */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h3 className="text-base font-semibold text-slate-900">Mastery by Handshape Group</h3>
          <div className="space-y-4">
            {CATEGORY_ORDER.map((category) => {
              const items = ASL_ALPHABET.filter((s) => s.category === category);
              const mastered = items.filter((s) => getLetterStatus(s.letter) === 'mastered').length;
              const practiced = items.filter(
                (s) => getLetterStatus(s.letter) === 'practiced'
              ).length;
              const pct = Math.round(((mastered + practiced * 0.5) / items.length) * 100);

              return (
                <div key={category} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">{category}</span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {mastered} mastered · {practiced} practiced · {items.length} total
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${(mastered / items.length) * 100}%` }}
                    />
                    <div
                      className="h-full bg-[#1D4ED8] transition-all"
                      style={{ width: `${(practiced / items.length) * 100}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {items.map((item) => {
                      const st = getLetterStatus(item.letter);
                      return (
                        <button
                          key={item.letter}
                          type="button"
                          onClick={() => {
                            onSelectLetter(item.letter);
                            document
                              .getElementById('learn-alphabet')
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className={`px-2 py-0.5 text-xs font-mono rounded border transition-colors ${
                            st === 'mastered'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : st === 'practiced'
                              ? 'bg-blue-50 border-blue-200 text-blue-800'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {item.letter}
                        </button>
                      );
                    })}
                    <span className="sr-only">{pct}% complete</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Assessment History Table */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">Recent Quiz Results</h3>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {quizHistory.length} recorded
            </span>
          </div>

          {quizHistory.length === 0 ? (
            <div className="py-10 text-center space-y-2 border border-dashed border-slate-200 rounded-lg">
              <p className="text-sm font-medium text-slate-700">No quiz attempts yet</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Complete a Letter Recognition or Word Reading round above to log your scores here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2.5 font-medium">Assessment</th>
                    <th className="pb-2.5 font-medium">Date</th>
                    <th className="pb-2.5 font-medium text-right">Score</th>
                    <th className="pb-2.5 font-medium text-right">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quizHistory.slice(0, 7).map((entry) => {
                    const acc = Math.round((entry.score / entry.total) * 100);
                    return (
                      <tr key={entry.id}>
                        <td className="py-2.5 font-medium text-slate-800">
                          {entry.mode === 'recognition' ? 'Letter Recognition' : 'Word Challenge'}
                        </td>
                        <td className="py-2.5 text-slate-500 font-mono tabular-nums">
                          {new Date(entry.dateIso).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                          {entry.score} / {entry.total}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {acc}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
