/**
 * BuilderHeader
 * Implements the exact two-row header from header-topbar-button-spec.md:
 *   Row 1 — dark nav  50px  bg #032d60  (NavItem cells with left-border dividers)
 *   Row 2 — toolbar   49px  bg #ffffff  (PillButtonGroup + Split + Outline + Brand)
 *
 * CSS variables must be present in :root — see §2 of the spec.
 * All button primitives are inlined here as per §4 and §5 of the spec.
 */

import type { ReactNode } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Settings,
  Undo2,
  Redo2,
  Scissors,
  Copy,
  Clipboard,
  Sparkles,
  LayoutPanelLeft,
  Play,
  ChevronDown,
  Zap,
} from 'lucide-react';
import { useBuilderStore } from '@/state/builderStore';
import { useNavigationStore } from '@/state/navigationStore';
import { useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: NavItem  (spec §4)
// Each cell in Row 1 has a left-border divider and hover tint.
// ─────────────────────────────────────────────────────────────────────────────

function NavItem({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`nav-item ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: PillButtonGroup  (spec §4)
// Shared outer pill border around multiple grouped icon buttons.
// ─────────────────────────────────────────────────────────────────────────────

function PillButtonGroup({ children }: { children: ReactNode }) {
  return <div className="pill-btn-group">{children}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: PillGroupButton  (spec §4)
// Individual icon button inside PillButtonGroup — 32×32, no outer border.
// ─────────────────────────────────────────────────────────────────────────────

function PillGroupButton({
  children,
  title,
  disabled,
  onClick,
}: {
  children: ReactNode;
  title?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className="pill-group-btn"
      title={title}
      disabled={disabled}
      onClick={onClick}
      aria-label={title}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: PillIconButton  (spec §4)
// Single circular icon button with its own pill border.
// ─────────────────────────────────────────────────────────────────────────────

function PillIconButton({
  children,
  title,
  onClick,
}: {
  children: ReactNode;
  title?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className="pill-icon-btn"
      title={title}
      onClick={onClick}
      aria-label={title}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: OutlineButton  (spec §4)
// Pill outline button — used for "Activate". Text color = accent-2 (#0250d9).
// ─────────────────────────────────────────────────────────────────────────────

function OutlineButton({
  children,
  onClick,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      className="outline-btn"
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: BrandButton  (spec §4)
// Solid brand pill — used for "Save". bg = #066afe, text = white.
// ─────────────────────────────────────────────────────────────────────────────

function BrandButton({
  children,
  onClick,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      className="brand-btn"
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Primitive: RunSplitButton  (spec §5)
// Left segment = outline pill with Play icon + "Run" label.
// Right segment = 28px wide pill with ChevronDown (dropdown toggle).
// ─────────────────────────────────────────────────────────────────────────────

function RunSplitButton({
  onPrimaryClick,
  onToggleMenu,
  menuOpen,
  disabled = false,
}: {
  onPrimaryClick: () => void;
  onToggleMenu: () => void;
  menuOpen: boolean;
  disabled?: boolean;
}) {
  return (
    <div className={`split-btn${disabled ? ' is-disabled' : ''}`}>
      {/* Left: icon + label (spec §5 left segment) */}
      <button
        type="button"
        className="split-btn-left"
        onClick={onPrimaryClick}
        disabled={disabled}
        aria-label="Run automation"
        title={disabled ? 'Add activities to run' : 'Run'}
      >
        <Play
          style={{ width: 14, height: 14 }}
          strokeWidth={2.5}
        />
        Run
      </button>
      {/* Right: chevron — dropdown trigger (spec §5 right segment: 28px) */}
      <button
        type="button"
        className="split-btn-right"
        onClick={onToggleMenu}
        aria-label="Run options"
        aria-expanded={menuOpen}
        title="Run options"
      >
        <ChevronDown style={{ width: 12, height: 12 }} strokeWidth={2} />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BuilderHeader — two-row shell  (spec §6)
// ─────────────────────────────────────────────────────────────────────────────

export function BuilderHeader() {
  const automationName    = useBuilderStore((s) => s.automationName);
  const setAutomationName = useBuilderStore((s) => s.setAutomationName);
  const columnActivities  = useBuilderStore((s) => s.columnActivities);
  const openRun           = useNavigationStore((s) => s.openRun);
  const goBack            = useNavigationStore((s) => s.goBack);

  const [editingName, setEditingName] = useState(false);
  const [runMenuOpen, setRunMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Check whether there are any activities to run before navigating
  const hasActivities = Object.values(columnActivities).some((acts) => acts.length > 0);

  function handleRunPrimary() {
    setRunMenuOpen(false);
    openRun();
  }

  function startEditing() {
    setEditingName(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function commitName() {
    setEditingName(false);
    if (!automationName.trim()) setAutomationName('Untitled Automation');
  }

  const navIconStyle: React.CSSProperties = {
    width: 16,
    height: 16,
    color: 'var(--slds-g-color-on-surface-inverse-1)',
    flexShrink: 0,
  };

  return (
    <header
      style={{ fontFamily: 'var(--slds-g-font-family-base)' }}
      className="builder-page__header"
    >
      {/* ══════════════════════════════════════════════════════════════════
          Row 1 — dark nav  (spec §6, 50px, bg #032d60)
      ══════════════════════════════════════════════════════════════════ */}
      <div className="nav-bar" role="banner" aria-label="Global header">

        {/* Back — first NavItem (border-left is intentional, spec §8 note 5) */}
        <NavItem>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="Go back"
            title="Back"
            onClick={goBack}
          >
            <ArrowLeft style={navIconStyle} strokeWidth={2} />
          </button>
        </NavItem>

        {/* Breadcrumb area — flex-1, holds app name + automation name */}
        <NavItem className="nav-item--flex1">
          {editingName ? (
            <input
              ref={inputRef}
              className="nav-name-input"
              value={automationName}
              onChange={(e) => setAutomationName(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') inputRef.current?.blur();
              }}
              aria-label="Automation name"
            />
          ) : (
            <span className="nav-breadcrumb" style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
              <span className="nav-breadcrumb-app">Marketing Data Studio</span>
              <span className="nav-breadcrumb-sep" style={{ margin: '0 6px' }}>/</span>
              <button
                type="button"
                className="nav-page-title"
                onClick={startEditing}
                title="Click to rename"
                aria-label="Rename automation"
              >
                {automationName}
              </button>
            </span>
          )}
        </NavItem>

        {/* Settings icon */}
        <NavItem>
          <Settings style={navIconStyle} strokeWidth={1.8} />
        </NavItem>

        {/* Help icon + label (spec §6) */}
        <NavItem className="nav-item--gap2">
          <HelpCircle style={navIconStyle} strokeWidth={1.8} />
          <span
            style={{
              color: 'var(--slds-g-color-on-surface-inverse-1)',
              fontSize: 'var(--slds-g-font-size-base)',
              lineHeight: '18px',
              whiteSpace: 'nowrap',
            }}
          >
            Help
          </span>
        </NavItem>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          Row 2 — toolbar  (spec §6, 49px, white, bottom border #c9c9c9)
      ══════════════════════════════════════════════════════════════════ */}
      <div
        className="toolbar-bar"
        role="toolbar"
        aria-label="Edit toolbar"
      >
        {/* Left: edit tool groups */}
        <div className="toolbar-left" aria-label="Edit actions">

          {/* Undo/Redo group (spec §4 PillButtonGroup) */}
          <PillButtonGroup>
            <PillGroupButton title="Undo (⌘Z)" disabled>
              <Undo2 style={{ width: 14, height: 14 }} strokeWidth={2} />
            </PillGroupButton>
            <PillGroupButton title="Redo (⇧⌘Z)" disabled>
              <Redo2 style={{ width: 14, height: 14 }} strokeWidth={2} />
            </PillGroupButton>
          </PillButtonGroup>

          {/* Cut / Copy / Paste group */}
          <PillButtonGroup>
            <PillGroupButton title="Cut (⌘X)" disabled>
              <Scissors style={{ width: 14, height: 14 }} strokeWidth={2} />
            </PillGroupButton>
            <PillGroupButton title="Copy (⌘C)" disabled>
              <Copy style={{ width: 14, height: 14 }} strokeWidth={2} />
            </PillGroupButton>
            <PillGroupButton title="Paste (⌘V)" disabled>
              <Clipboard style={{ width: 14, height: 14 }} strokeWidth={2} />
            </PillGroupButton>
          </PillButtonGroup>

          <div className="toolbar-sep" aria-hidden="true" />

          {/* Panel toggle + AI assistant (spec §4 PillIconButton) */}
          <PillIconButton title="Toggle panel">
            <LayoutPanelLeft style={{ width: 14, height: 14 }} strokeWidth={1.8} />
          </PillIconButton>
          <PillIconButton title="AI Assistant">
            <Sparkles style={{ width: 14, height: 14 }} strokeWidth={1.8} />
          </PillIconButton>
        </div>

        {/* Right: primary actions (spec §6 right cluster) */}
        <div className="toolbar-right">

          {/* Run — split button (spec §5) */}
          <RunSplitButton
            onPrimaryClick={handleRunPrimary}
            onToggleMenu={() => setRunMenuOpen((v) => !v)}
            menuOpen={runMenuOpen}
            disabled={!hasActivities}
          />

          {/* Activate — outline pill (spec §4 OutlineButton) */}
          <OutlineButton ariaLabel="Activate automation">
            <Zap style={{ width: 13, height: 13, marginRight: 6 }} strokeWidth={2} />
            Activate
          </OutlineButton>

          {/* Save — brand solid pill (spec §4 BrandButton) */}
          <BrandButton ariaLabel="Save automation">
            Save
          </BrandButton>
        </div>
      </div>
    </header>
  );
}
