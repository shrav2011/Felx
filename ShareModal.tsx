import React, { useState } from 'react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl: string;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, shareUrl }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-light-surface dark:bg-dark-surface rounded-lg shadow-xl p-6 w-full max-w-lg m-4 text-light-text dark:text-dark-text animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4 text-light-primary dark:text-dark-primary">Share Project</h2>
        <p className="text-light-text-secondary dark:text-dark-text-secondary mb-4">
          Anyone with this link can view a snapshot of your project.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={shareUrl}
            readOnly
            className="flex-1 w-full px-3 py-2 text-sm rounded-md bg-light-bg dark:bg-dark-bg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
          <button
            onClick={handleCopy}
            className="px-4 py-2 text-sm font-semibold rounded-md bg-light-primary dark:bg-dark-primary text-white hover:opacity-90 disabled:opacity-50 transition-all w-28"
            disabled={copied}
          >
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
        <button onClick={onClose} className="mt-6 w-full px-4 py-2 text-sm font-semibold rounded-md bg-light-panel dark:bg-dark-panel hover:opacity-90">
          Close
        </button>
      </div>
       <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default ShareModal;
