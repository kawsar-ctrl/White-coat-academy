import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  McqQuestion,
  QuestionReportReason,
  QuestionReportRecord,
  QuestionReportStatus,
  SubjectId,
} from '../types/learning';

const LOCAL_REPORTS_KEY = 'wca_local_reports_v1';

export const REPORT_REASON_LABELS: Record<QuestionReportReason, string> = {
  wrong_answer: 'সঠিক উত্তরটি ভুল দেওয়া আছে',
  typo_question: 'প্রশ্ন বা বানানে ভুল আছে',
  wrong_explanation: 'ব্যাখ্যা বা রেফারেন্সে অসঙ্গতি আছে',
  wrong_option: 'অপশনগুলোতে ভুল বা অস্পষ্টতা আছে',
  duplicate_or_unclear: 'প্রশ্ন অসম্পূর্ণ বা ডুপ্লিকেট',
};

function sanitizeId(raw: string, maxLen = 80): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned || `rep_${Date.now()}`;
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function loadLocalReports(): QuestionReportRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalReports(items: QuestionReportRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(items.slice(0, 60)));
  } catch {
    // Ignore storage quota issues
  }
}

export async function submitQuestionReport(
  user: User | null,
  input: {
    question: McqQuestion;
    reason: QuestionReportReason;
    details: string;
  }
): Promise<QuestionReportRecord> {
  const reportId = sanitizeId(`rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, 80);
  const now = Date.now();
  const questionPreview = input.question.question.trim().slice(0, 220);
  const details = input.details.trim().slice(0, 400);

  if (!user) {
    const localRecord: QuestionReportRecord = {
      id: reportId,
      questionId: sanitizeId(input.question.id, 80),
      subjectId: input.question.subjectId,
      chapterId: sanitizeId(input.question.chapterId, 80),
      questionPreview,
      reason: input.reason,
      details,
      reporterUid: 'guest_local',
      reporterName: 'অতিথি শিক্ষার্থী',
      status: 'pending',
      createdAtMs: now,
      updatedAtMs: now,
    };
    const next = [localRecord, ...loadLocalReports()];
    saveLocalReports(next);
    return localRecord;
  }

  const reporterName = (user.displayName || user.email || 'শিক্ষার্থী').trim().slice(0, 120);
  const docRef = doc(db, 'questionReports', reportId);

  const payload = {
    id: reportId,
    questionId: sanitizeId(input.question.id, 80),
    subjectId: input.question.subjectId,
    chapterId: sanitizeId(input.question.chapterId, 80),
    questionPreview,
    reason: input.reason,
    details,
    reporterUid: user.uid,
    reporterName,
    status: 'pending' as QuestionReportStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `questionReports/${reportId}`);
  }

  return {
    id: reportId,
    questionId: payload.questionId,
    subjectId: payload.subjectId,
    chapterId: payload.chapterId,
    questionPreview,
    reason: payload.reason,
    details,
    reporterUid: user.uid,
    reporterName,
    status: 'pending',
    createdAtMs: now,
    updatedAtMs: now,
  };
}

function mapReportDoc(id: string, d: Record<string, unknown>): QuestionReportRecord {
  const validSubjects: SubjectId[] = [
    'bio_1',
    'bio_2',
    'chem_1',
    'chem_2',
    'phys_1',
    'phys_2',
    'eng',
    'gk',
  ];
  const sub = validSubjects.includes(d.subjectId as SubjectId)
    ? (d.subjectId as SubjectId)
    : 'bio_1';
  const validReasons: QuestionReportReason[] = [
    'wrong_answer',
    'typo_question',
    'wrong_explanation',
    'wrong_option',
    'duplicate_or_unclear',
  ];
  const reason = validReasons.includes(d.reason as QuestionReportReason)
    ? (d.reason as QuestionReportReason)
    : 'wrong_answer';
  const status: QuestionReportStatus =
    d.status === 'resolved' || d.status === 'dismissed' ? d.status : 'pending';

  return {
    id,
    questionId: typeof d.questionId === 'string' ? d.questionId : id,
    subjectId: sub,
    chapterId: typeof d.chapterId === 'string' ? d.chapterId : '',
    questionPreview: typeof d.questionPreview === 'string' ? d.questionPreview : '',
    reason,
    details: typeof d.details === 'string' ? d.details : '',
    reporterUid: typeof d.reporterUid === 'string' ? d.reporterUid : '',
    reporterName: typeof d.reporterName === 'string' ? d.reporterName : 'শিক্ষার্থী',
    status,
    adminNote: typeof d.adminNote === 'string' ? d.adminNote : undefined,
    resolvedByUid: typeof d.resolvedByUid === 'string' ? d.resolvedByUid : undefined,
    createdAtMs: toMs(d.createdAt),
    updatedAtMs: toMs(d.updatedAt),
  };
}

export function subscribeAllQuestionReports(
  isAdmin: boolean,
  callbacks: {
    onChange: (reports: QuestionReportRecord[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  if (!isAdmin) {
    callbacks.onChange([]);
    return () => undefined;
  }

  const q = query(collection(db, 'questionReports'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) =>
        mapReportDoc(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      callbacks.onChange(items);
    },
    (err) => {
      callbacks.onError(err instanceof Error ? err : new Error(String(err)));
    }
  );
}

export function subscribeMyQuestionReports(
  uid: string | undefined,
  callbacks: {
    onChange: (reports: QuestionReportRecord[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  if (!uid) {
    callbacks.onChange(loadLocalReports());
    return () => undefined;
  }

  const q = query(
    collection(db, 'questionReports'),
    where('reporterUid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) =>
        mapReportDoc(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      callbacks.onChange(items);
    },
    (err) => {
      callbacks.onError(err instanceof Error ? err : new Error(String(err)));
    }
  );
}

export async function adminResolveQuestionReport(
  adminUser: User,
  reportId: string,
  status: 'resolved' | 'dismissed',
  adminNote = ''
): Promise<void> {
  const safeId = sanitizeId(reportId, 80);
  const docRef = doc(db, 'questionReports', safeId);
  try {
    await updateDoc(docRef, {
      status,
      adminNote: adminNote.trim().slice(0, 300),
      resolvedByUid: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `questionReports/${safeId}`);
  }
}
