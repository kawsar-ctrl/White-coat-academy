import React, { useEffect, useState } from 'react';
import { AlertCircle, Lightbulb, Loader2, Sparkles } from 'lucide-react';
import { McqQuestion } from '../types/learning';
import { getChapterById, getSubjectById } from '../data/curriculum';

interface AiExplanationData {
  simpleExplanationBn: string;
  shortcutTrickBn: string;
  commonTrapBn: string;
}

const sessionExplanationCache = new Map<string, AiExplanationData>();

interface AiDoubtSolverPanelProps {
  question: McqQuestion;
  studentPickedIndex?: number;
}

export const AiDoubtSolverPanel: React.FC<AiDoubtSolverPanelProps> = ({
  question,
  studentPickedIndex,
}) => {
  const cacheKey = `${question.id}_${studentPickedIndex ?? 'none'}`;
  const [data, setData] = useState<AiExplanationData | null>(
    () => sessionExplanationCache.get(cacheKey) || null
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [open, setOpen] = useState(() => sessionExplanationCache.has(cacheKey));

  useEffect(() => {
    const cached = sessionExplanationCache.get(cacheKey) || null;
    setData(cached);
    setOpen(Boolean(cached));
    setErrorMsg(null);
    setLoading(false);
  }, [cacheKey]);

  const handleRequestExplanation = async () => {
    const cached = sessionExplanationCache.get(cacheKey);
    if (cached) {
      setData(cached);
      setOpen((prev) => !prev);
      return;
    }

    setOpen(true);
    setLoading(true);
    setErrorMsg(null);

    try {
      const subjectName = getSubjectById(question.subjectId)?.nameBn || 'বিজ্ঞান';
      const chapterName = getChapterById(question.chapterId)?.nameBn || '';

      const response = await fetch('/api/explain-mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          options: question.options,
          correctIndex: question.correctIndex,
          studentPickedIndex,
          subjectName,
          chapterName,
          existingExplanation: question.explanation,
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        data?: AiExplanationData;
        error?: string;
      };

      if (!response.ok || !json.ok || !json.data) {
        throw new Error(json.error || 'সার্ভার থেকে ব্যাখ্যা পাওয়া যায়নি।');
      }

      sessionExplanationCache.set(cacheKey, json.data);
      setData(json.data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'AI টিউটরের সাথে সংযোগ স্থাপন করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2.5 pt-2">
      <button
        type="button"
        onClick={() => void handleRequestExplanation()}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl glass-btn-secondary text-[#6D4ACF] dark:text-[#C4B5FD] disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
        <span>
          {loading
            ? 'AI টিউটর ব্যাখ্যা তৈরি করছে...'
            : data
              ? open
                ? 'AI শর্টকাট ও ব্যাখ্যা লুকান'
                : 'AI সহজ ব্যাখ্যা ও শর্টকাট দেখুন'
              : 'AI টিউটর: সহজ ব্যাখ্যা ও শর্টকাট'}
        </span>
      </button>

      {open && (loading || errorMsg || data) && (
        <div className="p-4 rounded-xl bg-gradient-to-br from-[#F3EEFF]/85 to-white/80 dark:from-[#231746]/85 dark:to-[#171030]/85 border border-[#C6B4F0]/80 dark:border-violet-400/30 space-y-2.5 text-xs sm:text-sm">
          {loading && (
            <div className="flex items-center gap-2 text-[#554578] dark:text-[#B6ABD6]">
              <Loader2 className="w-4 h-4 animate-spin text-[#6D4ACF] dark:text-[#C4B5FD]" />
              <span>সহজ বাংলা ব্যাখ্যা ও পরীক্ষার ট্রিক প্রস্তুত হচ্ছে...</span>
            </div>
          )}

          {errorMsg && !loading && (
            <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {data && !loading && (
            <div className="space-y-2.5">
              <div>
                <div className="text-[11px] font-bold text-[#6D4ACF] dark:text-[#C4B5FD]">
                  সহজ কনসেপ্ট বিশ্লেষণ
                </div>
                <p className="text-[#1D1336] dark:text-[#F4F0FF] leading-relaxed mt-0.5">
                  {data.simpleExplanationBn}
                </p>
              </div>

              {data.shortcutTrickBn && (
                <div className="p-2.5 rounded-lg bg-emerald-50/85 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-400/25 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-950 dark:text-emerald-100 leading-relaxed">
                    <strong>শর্টকাট ট্রিক:</strong> {data.shortcutTrickBn}
                  </div>
                </div>
              )}

              {data.commonTrapBn && (
                <div className="text-xs text-[#554578] dark:text-[#B6ABD6] leading-relaxed">
                  <strong className="text-amber-800 dark:text-amber-300">পরীক্ষার ফাঁদ সতর্কতা:</strong>{' '}
                  {data.commonTrapBn}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
