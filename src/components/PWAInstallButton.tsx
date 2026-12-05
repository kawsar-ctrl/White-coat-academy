import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { canPromptNatively, canShowIosGuide, isInstalled, promptInstall } = usePWAInstall();
  const [iosHelpOpen, setIosHelpOpen] = useState(false);

  if (isInstalled || (!canPromptNatively && !canShowIosGuide)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canPromptNatively) {
            void promptInstall();
          } else {
            setIosHelpOpen(true);
          }
        }}
        title="মোবাইল বা ডেস্কটপ অ্যাপ হিসেবে ইনস্টল করুন"
        className={`inline-flex items-center justify-center gap-1.5 glass-btn-secondary text-[#6D4ACF] dark:text-[#C4B5FD] rounded-xl font-semibold whitespace-nowrap shrink-0 ${
          compact ? 'h-9 px-2.5 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden xl:inline' : ''}>অ্যাপ ইনস্টল</span>
      </button>

      {iosHelpOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1336]/55 dark:bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setIosHelpOpen(false)}
        >
          <div
            className="bio-card rounded-2xl max-w-sm w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#1D1336] dark:text-[#F4F0FF]">
                আইফোন বা আইপ্যাডে ইনস্টল করুন
              </h3>
              <button
                type="button"
                onClick={() => setIosHelpOpen(false)}
                className="p-1.5 rounded-lg glass-btn-secondary text-[#554578] dark:text-[#B6ABD6]"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="space-y-2.5 text-xs sm:text-sm text-[#4B3B6E] dark:text-[#C5BCE2] leading-relaxed list-decimal pl-4">
              <li>
                Safari ব্রাউজারের নিচের <Share className="inline w-3.5 h-3.5 mx-1 text-[#6D4ACF]" />{' '}
                <strong>Share</strong> বাটনে ট্যাপ করুন।
              </li>
              <li>
                তালিকা থেকে <strong>Add to Home Screen</strong> অপশনটি নির্বাচন করুন।
              </li>
              <li>
                উপরে ডানদিকের <strong>Add</strong> চাপলেই WHITE COAT ACADEMY অ্যাপ হিসেবে হোম স্ক্রিনে যুক্ত হবে।
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { isOnline } = usePWAInstall();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 bio-card rounded-2xl px-4 py-2.5 border border-amber-300 dark:border-amber-400/40 bg-amber-50/95 dark:bg-amber-950/90 text-amber-950 dark:text-amber-100 shadow-lg flex items-center gap-2 text-xs font-semibold"
    >
      <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
      <span>অফলাইন মোড সক্রিয় · আগে দেখা প্রশ্ন ও মক টেস্ট ব্যবহার করা যাচ্ছে</span>
    </div>
  );
};
