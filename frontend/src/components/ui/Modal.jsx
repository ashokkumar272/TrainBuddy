import React, { useEffect } from 'react';
import Button from './Button';

export const Modal = ({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-md',
}) => {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleEsc);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-surface-950/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      {/* Phones: bottom sheet. sm+: centered dialog. */}
      <div
        className={`relative w-full ${maxWidth} max-h-[92dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl border border-surface-200 shadow-2xl overflow-hidden animate-sheet-up sm:animate-scale-in z-10`}
      >
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 flex-shrink-0" aria-hidden="true">
          <span className="w-10 h-1.5 rounded-full bg-surface-200" />
        </div>
        {(title || description) && (
          <div className="px-5 sm:px-6 pt-3 sm:pt-6 pb-4 border-b border-surface-100 flex items-start justify-between gap-4 flex-shrink-0">
            <div>
              {title && (
                <h3 className="text-lg font-bold text-surface-900 font-display">{title}</h3>
              )}
              {description && (
                <p className="text-sm text-surface-500 mt-1">{description}</p>
              )}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="-mr-2 -mt-1 p-2.5 rounded-xl text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        )}
        <div className="p-5 sm:p-6 pb-safe-3 sm:pb-6 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => {
  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${
            variant === 'danger'
              ? 'bg-red-50 text-red-600 ring-1 ring-red-100'
              : 'bg-primary-50 text-primary-600 ring-1 ring-primary-100'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-surface-900 font-display">{title}</h3>
        {description && (
          <p className="text-sm text-surface-500 mt-1.5 leading-relaxed">{description}</p>
        )}
        <div className="flex flex-col-reverse sm:flex-row gap-2.5 w-full mt-6">
          <Button
            variant="outline"
            className="flex-1 !py-3 sm:!py-2.5"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            className="flex-1 !py-3 sm:!py-2.5"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
