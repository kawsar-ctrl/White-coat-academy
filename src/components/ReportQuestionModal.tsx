import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { McqQuestion, QuestionReportReason } from '../types/learning';
import { REPORT_REASON_LABELS } from '../services/reportStore';

interface ReportQuestionModalProps {
  question: McqQuestion | null;
  onClose: () => void;
  onSubmitReport: (input: {
    question: McqQuestion;
    reason: QuestionReportReason;
    details: string;
  }) => Promise<void>;
}

const REASONS: QuestionReportReason[] = [
  'wrong_answer',
  'typo_question',
  'wrong_explanation',
  'wrong_option',
  'duplicate_or_unclear',
];

export const ReportQuestionModal: React.FC<ReportQuestionModalProps> = ({
  question,
  onClose,
  onSubmitReport,
}) => {
  const [reason, setReason] = useState<QuestionReportReason>('wrong_answer');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setReason('wrong_answer');
    setDetails('');
    setSubmitted(false);
    setErrorMsg(null);
  }, [question?.id]);

  if (!question) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmitReport({ question, reason, details });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'রিপোর্ট জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D1336]/55 dark:bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bio-card rounded-2xl max-w-lg w-full p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D1336] dark:text-[#F4F0FF]">
            <Flag className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>প্রশ্নে ভুল বা সংশোধন জানান</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg glass-btn-secondary text-[#554578] dark:text-[#B6ABD6]"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bio-subpanel rounded-xl p-3 text-xs text-[#4B3B6E] dark:text-[#C5BCE2] leading-relaxed line-clamp-3">
          {question.question}
        </div>

        {submitted ? (
          <div className="p-5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-400/35 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-300 mx-auto" />
            <div className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
              ধন্যবাদ! আপনার রিপোর্টটি এডমিন কিউতে জমা হয়েছে।
            </div>
            <p className="text-xs text-emerald-800 dark:text-emerald-200">
              যাচাইয়ের পর প্রয়োজনীয় সংশোধন করা হবে।
            </p>
            <button
              type="button"
              onClick={onClose}
              className="glass-btn-primary px-4 py-2 text-xs font-semibold rounded-xl"
            >
              বন্ধ করুন
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#554578] dark:text-[#B6ABD6]">
                সমস্যার ধরন নির্বাচন করুন
              </label>
              <div className="space-y-2">
                {REASONS.map((r) => (
                  <label
                    key={r}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      reason === r
                        ? 'glass-option-selected font-semibold text-[#1D1336] dark:text-[#F4F0FF]'
                        : 'glass-option text-[#4B3B6E] dark:text-[#C5BCE2]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reportReason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="accent-[#6D4ACF]"
                    />
                    <span>{REPORT_REASON_LABELS[r]}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#554578] dark:text-[#B6ABD6]">
                সঠিক তথ্য বা বিস্তারিত মন্তব্য (ঐচ্ছিক)
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="যেমন: গাজী আজমল স্যারের বইয়ের ৩২ পৃষ্ঠায় সঠিক উত্তর খ হবে..."
                className="w-full px-3 py-2 text-xs rounded-xl glass-input text-[#1D1336] dark:text-[#F4F0FF]"
              />
            </div>

            {errorMsg && (
              <div className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-400/30 rounded-xl px-3 py-2">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-[#554578] dark:text-[#B6ABD6] hover:underline"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="glass-btn-primary px-4 py-2 text-xs font-semibold rounded-xl disabled:opacity-60"
              >
                {submitting ? 'জমা হচ্ছে...' : 'রিপোর্ট পাঠান'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
