import { useState, useEffect } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { useNavigationStore } from '@/state/navigationStore';
import { useBuilderStore } from '@/state/builderStore';

type Option = 'scratch' | 'agentforce' | 'template';

interface Props {
  onClose: () => void;
}

export function CreateAutomationModal({ onClose }: Props) {
  const [selected, setSelected] = useState<Option>('scratch');
  const navigate = useNavigationStore((s) => s.navigate);
  const setAutomationName = useBuilderStore((s) => s.setAutomationName);

  // Lock background scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  function handleNext() {
    if (selected === 'scratch') {
      setAutomationName('Untitled Automation');
      navigate('builder');
    }
    // agentforce / template not yet implemented — keep selected but do nothing
  }

  return (
    <>
      {/* Backdrop */}
      <div className="modal-backdrop" onClick={onClose} aria-hidden="true" />

      {/* Modal */}
      <div
        className="slds-modal slds-fade-in-open create-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-modal-title"
      >
        <div className="slds-modal__container create-modal__container">

          {/* Close button */}
          <button
            type="button"
            className="slds-button slds-button_icon slds-modal__close slds-button_icon-inverse create-modal__close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} strokeWidth={2} />
          </button>

          {/* Header */}
          <div className="slds-modal__header create-modal__header">
            <h1 id="create-modal-title" className="slds-modal__title create-modal__title">
              Create an Automation
            </h1>
          </div>

          {/* Body */}
          <div className="slds-modal__content create-modal__body">
            <div className="create-modal__options">

              {/* Scratch */}
              <button
                type="button"
                className={`visual-picker${selected === 'scratch' ? ' is-selected' : ''}`}
                onClick={() => setSelected('scratch')}
                aria-pressed={selected === 'scratch'}
              >
                {selected === 'scratch' && (
                  <span className="visual-picker__check" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                <div className="visual-picker__figure visual-picker__figure--scratch">
                  <Plus size={32} strokeWidth={1.5} color="#444" />
                </div>
                <div className="visual-picker__body">
                  <div className="visual-picker__title">Start from Scratch</div>
                  <div className="visual-picker__desc">
                    Build a workflow from the ground up with full control.
                  </div>
                </div>
              </button>

              {/* Agentforce */}
              <button
                type="button"
                className={`visual-picker${selected === 'agentforce' ? ' is-selected' : ''}`}
                onClick={() => setSelected('agentforce')}
                aria-pressed={selected === 'agentforce'}
              >
                {selected === 'agentforce' && (
                  <span className="visual-picker__check" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                <div className="visual-picker__figure visual-picker__figure--agentforce">
                  <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 72, height: 72 }}>
                    <circle cx="40" cy="40" r="40" fill="#e8f4fd" />
                    <circle cx="40" cy="28" r="14" fill="#0176d3" />
                    <ellipse cx="40" cy="58" rx="22" ry="14" fill="#0176d3" opacity="0.7" />
                    <circle cx="34" cy="26" r="3" fill="white" />
                    <circle cx="46" cy="26" r="3" fill="white" />
                    <path d="M35 34 Q40 38 45 34" stroke="white" strokeWidth="2" fill="none"
                      strokeLinecap="round" />
                  </svg>
                </div>
                <div className="visual-picker__body">
                  <div className="visual-picker__title">Create with Agentforce</div>
                  <div className="visual-picker__desc">
                    Describe your need and let AI generate the workflow.
                  </div>
                </div>
              </button>

              {/* Template */}
              <button
                type="button"
                className={`visual-picker${selected === 'template' ? ' is-selected' : ''}`}
                onClick={() => setSelected('template')}
                aria-pressed={selected === 'template'}
              >
                {selected === 'template' && (
                  <span className="visual-picker__check" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                <div className="visual-picker__figure visual-picker__figure--template">
                  <svg viewBox="0 0 80 80" aria-hidden="true" style={{ width: 72, height: 72 }}>
                    <rect x="8" y="8" width="64" height="64" rx="8" fill="#e8f5e9" />
                    <rect x="18" y="20" width="44" height="6" rx="3" fill="#2e844a" opacity="0.6" />
                    <rect x="18" y="32" width="30" height="4" rx="2" fill="#2e844a" opacity="0.4" />
                    <rect x="18" y="40" width="36" height="4" rx="2" fill="#2e844a" opacity="0.4" />
                    <rect x="18" y="48" width="24" height="4" rx="2" fill="#2e844a" opacity="0.3" />
                    <path d="M54 52 L62 44 L66 48 L54 60 L46 52 L50 48 Z" fill="#2e844a" />
                  </svg>
                </div>
                <div className="visual-picker__body">
                  <div className="visual-picker__title">Start with a Template</div>
                  <div className="visual-picker__desc">
                    Use a ready-made workflow and tailor it quickly.
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="slds-modal__footer create-modal__footer">
            {/* Progress dots */}
            <div className="create-modal__dots">
              <span className="create-modal__dot create-modal__dot--active" />
              <span className="create-modal__dot" />
              <span className="create-modal__dot" />
              <span className="create-modal__dot" />
            </div>
            <div className="create-modal__footer-actions">
              <button
                type="button"
                className="slds-button slds-button_neutral"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="slds-button slds-button_brand"
                onClick={handleNext}
                disabled={selected !== 'scratch'}
                title={selected !== 'scratch' ? 'Only "Start from Scratch" is available' : undefined}
              >
                Next
              </button>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
