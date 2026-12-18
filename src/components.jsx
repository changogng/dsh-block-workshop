import React from 'react';
import { createPortal } from 'react-dom';
import { Icon, EmptyBlocks } from './icons.jsx';
import { proxyImage } from './api.js';

export function Spinner({ label }) {
  return (
    <span className="pcl-spinnerWrap" role="status" aria-live="polite">
      <span className="pcl-spinner" aria-hidden="true" />
      {label ? <span className="pcl-srOnly">{label}</span> : null}
    </span>
  );
}

export function Pill({ tone = 'neutral', children, className = '' }) {
  return <span className={`pcl-pill pcl-pill--${tone} ${className}`}>{children}</span>;
}

/** Accessible modal with a focus trap, Escape handling, and focus restoration. */
export function Modal({ titleId, onClose, size = 'md', children, closeLabel, closeDisabled = false }) {
  const ref = React.useRef(null);
  const previousFocus = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const closeDisabledRef = React.useRef(closeDisabled);
  closeDisabledRef.current = closeDisabled;
  const requestClose = () => {
    if (!closeDisabledRef.current) onCloseRef.current?.();
  };
  React.useEffect(() => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = ref.current;
    const selector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    const focusFirst = () => {
      const nodes = dialog ? [...dialog.querySelectorAll(selector)].filter((node) => node.offsetParent !== null) : [];
      (nodes[0] ?? dialog)?.focus?.();
    };
    const timer = window.setTimeout(focusFirst, 0);
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (!closeDisabledRef.current) onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;
      const nodes = [...dialog.querySelectorAll(selector)].filter((node) => node.offsetParent !== null);
      if (nodes.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = oldOverflow;
      if (previousFocus.current && document.contains(previousFocus.current)) previousFocus.current.focus?.();
    };
  }, []);
  return createPortal(
    <div
      className="pcl-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div
        ref={ref}
        className={`pcl-modal pcl-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <button type="button" className="pcl-modalClose" onClick={requestClose} disabled={closeDisabled} aria-label={closeLabel}>
          <Icon name="close" size={18} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Implements arrow, Home, and End navigation for a horizontal tablist. */
export function handleTabArrowKeys(event, values, current, onSelect) {
  const index = values.indexOf(current);
  if (index < 0) return;
  let nextIndex = -1;
  if (event.key === 'ArrowRight') nextIndex = (index + 1) % values.length;
  else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + values.length) % values.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = values.length - 1;
  if (nextIndex < 0) return;
  event.preventDefault();
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  onSelect(values[nextIndex]);
  tabs[nextIndex]?.focus();
}

export function Switch({ checked, onChange, label, description, disabled = false }) {
  const id = React.useId();
  return (
    <div className="pcl-switchRow">
      <div className="pcl-switchCopy">
        <label htmlFor={id} className="pcl-switchLabel">{label}</label>
        {description ? <p id={`${id}-desc`} className="pcl-switchDesc">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        className={`pcl-switch ${checked ? 'is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="pcl-switchThumb" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ProjectIcon({ title, iconUrl, kind = 'mod', size = 'md' }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [iconUrl]);
  const monogram = String(title ?? '?').replace(/[\s\-_:]/g, '').slice(0, 2).toUpperCase() || '?';
  return (
    <span className={`pcl-projectIcon pcl-projectIcon--${size} pcl-kind-${kind}`} aria-hidden="true">
      {iconUrl && !failed ? (
        <img src={proxyImage(iconUrl)} alt="" loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <span className="pcl-monogram">{monogram}</span>
      )}
    </span>
  );
}

export function Toast({ toast, onDismiss, t }) {
  React.useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.kind === 'error' ? 8000 : 5000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);
  if (!toast) return null;
  return (
    <div className={`pcl-toast pcl-toast--${toast.kind ?? 'info'}`} role={toast.kind === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span className="pcl-toastIcon" aria-hidden="true"><Icon name={toast.kind === 'error' ? 'warning' : toast.kind === 'success' ? 'check' : 'info'} size={16} /></span>
      <span className="pcl-toastText">{toast.message}</span>
      <button type="button" className="pcl-toastClose" onClick={() => onDismiss(toast.id)} aria-label={t('common.close')}>
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}

export function EmptyState({ title, body, children, label }) {
  return (
    <div className="pcl-empty">
      <EmptyBlocks label={label ?? ''} />
      <div>
        <h3 className="pcl-emptyTitle">{title}</h3>
        {body ? <p className="pcl-emptyBody">{body}</p> : null}
        {children ? <div className="pcl-emptyActions">{children}</div> : null}
      </div>
    </div>
  );
}

export function SkeletonCards({ count = 6 }) {
  return (
    <div className="pcl-cardGrid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="pcl-card pcl-skeletonCard" key={index}>
          <div className="pcl-skeletonRow">
            <span className="pcl-skeleton pcl-skeletonIcon" />
            <span className="pcl-skeletonCol">
              <span className="pcl-skeleton pcl-skeletonTitle" />
              <span className="pcl-skeleton pcl-skeletonShort" />
            </span>
          </div>
          <span className="pcl-skeleton pcl-skeletonLine" />
          <span className="pcl-skeleton pcl-skeletonLine pcl-skeletonLine--short" />
          <span className="pcl-skeleton pcl-skeletonLine" />
        </div>
      ))}
    </div>
  );
}

export function ErrorPanel({ title, message, retryLabel, onRetry }) {
  return (
    <div className="pcl-errorPanel" role="alert">
      <span className="pcl-errorIcon" aria-hidden="true"><Icon name="warning" size={20} /></span>
      <div>
        <strong>{title}</strong>
        {message ? <p>{message}</p> : null}
      </div>
      {onRetry ? <button type="button" className="pcl-button pcl-button--quiet" onClick={onRetry}>{retryLabel}</button> : null}
    </div>
  );
}
