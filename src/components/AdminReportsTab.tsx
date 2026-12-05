import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Flag, Search, XCircle } from 'lucide-react';
import { QuestionReportRecord, QuestionReportStatus } from '../types/learning';
import { REPORT_REASON_LABELS } from '../services/reportStore';
import { getChapterById, getSubjectById } from '../data/curriculum';

interface AdminReportsTabProps {
  reports: QuestionReportRecord[];
  onResolve?: (
    reportId: string,
    status: 'resolved' | 'dismissed',
    adminNote?: string
  ) => Promise<void>;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

const STATUS_META: Record<
  QuestionReportStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'অপেক্ষমান',
    badgeClass:
      'bg-amber-50/90 dark:bg-amber-950/60 border-amber-300 dark:border-amber-400/40 text-amber-900 dark:text-amber-200',
  },
  resolved: {
    label: 'সমাধান হয়েছে',
    badgeClass:
      'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-400/40 text-emerald-900 dark:text-emerald-200',
  },
  dismissed: {
    label: 'বাতিলকৃত',
    badgeClass:
      'bg-slate-100/90 dark:bg-slate-900/60 border-slate-300 dark:border-slate-500/40 text-slate-700 dark:text-slate-300',
  },
};

export const AdminReportsTab: React.FC<AdminReportsTabProps> = ({
  reports,
  onResolve,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | QuestionReportStatus>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: reports.length,
      pending: reports.filter((r) => r.status === 'pending').length,
      resolved: reports.filter((r) => r.status === 'resolved').length,
      dismissed: reports.filter((r) => r.status === 'dismissed').length,
    }),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      const subjectName = getSubjectById(item.subjectId)?.nameBn || '';
      const chapterName = getChapterById(item.chapterId)?.nameBn || '';
      const haystack = `${item.questionPreview} ${item.details} ${item.reporterName} ${subjectName} ${chapterName} ${REPORT_REASON_LABELS[item.reason]}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [reports, statusFilter, searchQuery]);

  const handleAction = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (!onResolve) return;
    setBusyId(reportId);
    setErrorMsg(null);
    try {
      await onResolve(reportId, status, adminNotes[reportId] || '');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'রিপোর্ট স্ট্যাটাস আপডেট করা যায়নি।'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="bio-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#1D1336] dark:text-[#F4F0FF] flex items-center gap-2">
            <Flag className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            শিক্ষার্থীদের প্রশ্ন সংশোধন রিপোর্ট কিউ
          </h2>
          <p className="text-xs text-[#554578] dark:text-[#B6ABD6] mt-0.5">
            প্রশ্ন, উত্তর বা ব্যাখ্যায় শিক্ষার্থীদের পাঠানো সংশোধন অনুরোধ যাচাই করে নিষ্পত্তি করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 glass-segment-track rounded-xl">
          {(
            [
              { id: 'pending', label: `অপেক্ষমান (${toBnDigits(counts.pending)})` },
              { id: 'resolved', label: `সমাধান (${toBnDigits(counts.resolved)})` },
              { id: 'dismissed', label: `বাতিল (${toBnDigits(counts.dismissed)})` },
              { id: 'all', label: `সকল (${toBnDigits(counts.all)})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStatusFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
                statusFilter === item.id
                  ? 'glass-segment-active'
                  : 'text-[#554578] dark:text-[#B6ABD6] hover:text-[#1D1336] dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-3.5 h-3.5 text-[#554578] dark:text-[#B6ABD6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="প্রশ্ন, শিক্ষার্থী, বিষয় বা কারণ খুঁজুন..."
          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl glass-input text-[#1D1336] dark:text-[#F4F0FF]"
        />
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50/90 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-400/30 text-xs font-medium text-rose-800 dark:text-rose-200">
          {errorMsg}
        </div>
      )}

      {filteredReports.length === 0 ? (
        <div className="bio-subpanel rounded-2xl p-10 text-center space-y-2">
          <Clock className="w-8 h-8 text-[#6D4ACF] dark:text-[#C4B5FD] mx-auto opacity-80" />
          <div className="text-sm font-semibold text-[#1D1336] dark:text-[#F4F0FF]">
            এই ক্যাটাগরিতে কোনো প্রশ্ন রিপোর্ট নেই
          </div>
          <p className="text-xs text-[#554578] dark:text-[#B6ABD6]">
            শিক্ষার্থীরা কোনো প্রশ্নে ভুল জানালে এখানে সাথে সাথে তালিকাভুক্ত হবে।
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((report) => {
            const subName = getSubjectById(report.subjectId)?.nameBn || report.subjectId;
            const chName = getChapterById(report.chapterId)?.nameBn || report.chapterId;
            const statusMeta = STATUS_META[report.status];
            const dateStr = new Date(report.createdAtMs).toLocaleDateString('bn-BD', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <article
                key={report.id}
                className="bio-subpanel rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#554578] dark:text-[#B6ABD6]">
                    <span className="font-semibold text-[#1D1336] dark:text-[#F4F0FF]">
                      {subName}
                    </span>
                    {chName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{chName}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">ID: {report.questionId}</span>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white/70 dark:bg-[#140E27]/80 border border-white/80 dark:border-white/10 text-xs sm:text-sm font-medium text-[#1D1336] dark:text-[#F4F0FF] leading-relaxed">
                  {report.questionPreview || 'প্রশ্নের বিবরণ নেই'}
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="text-[#554578] dark:text-[#B6ABD6]">
                      সমস্যার ধরন:{' '}
                      <strong className="text-rose-700 dark:text-rose-300">
                        {REPORT_REASON_LABELS[report.reason]}
                      </strong>
                    </div>
                    {report.details && (
                      <div className="text-[#1D1336] dark:text-[#F4F0FF] leading-relaxed">
                        <strong>শিক্ষার্থীর মন্তব্য:</strong> {report.details}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 sm:text-right text-[#554578] dark:text-[#B6ABD6]">
                    <div>
                      রিপোর্ট করেছেন:{' '}
                      <strong className="text-[#1D1336] dark:text-[#F4F0FF]">
                        {report.reporterName}
                      </strong>
                    </div>
                    <div className="font-mono-tabular">তারিখ: {dateStr}</div>
                  </div>
                </div>

                {report.status === 'pending' && onResolve ? (
                  <div className="pt-2 border-t border-[#E4D9FF]/60 dark:border-white/10 flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <input
                      type="text"
                      maxLength={300}
                      value={adminNotes[report.id] || ''}
                      onChange={(e) =>
                        setAdminNotes((prev) => ({
                          ...prev,
                          [report.id]: e.target.value,
                        }))
                      }
                      placeholder="সমাধান নোট লিখুন (ঐচ্ছিক)..."
                      className="flex-1 px-3 py-2 text-xs rounded-xl glass-input text-[#1D1336] dark:text-[#F4F0FF]"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => void handleAction(report.id, 'resolved')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl glass-btn-primary disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        সংশোধিত / সমাধান
                      </button>
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => void handleAction(report.id, 'dismissed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl glass-btn-secondary text-[#554578] dark:text-[#B6ABD6] disabled:opacity-60"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        বাতিল করুন
                      </button>
                    </div>
                  </div>
                ) : (
                  report.adminNote && (
                    <div className="pt-2 border-t border-[#E4D9FF]/60 dark:border-white/10 text-xs text-[#554578] dark:text-[#B6ABD6]">
                      <strong>এডমিন নোট:</strong> {report.adminNote}
                    </div>
                  )
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
