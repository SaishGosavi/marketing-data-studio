/**
 * AppShell
 *
 * Exact React translation of the design-system-2-starter-kit-main shell components:
 *
 *   shell/globalHeader/globalHeader.html   → <header class="slds-global-header …">
 *   shell/globalNavigation/globalNavigation.html → <div class="slds-context-bar">
 *   shell/waffle/waffle.html               → <button class="slds-icon-waffle_container">
 *
 * LWC → React mapping:
 *   lightning-layout horizontal-align="spread" vertical-align="center"
 *     → slds-grid slds-grid_align-spread slds-grid_vertical-align-center
 *   lightning-layout-item flexibility="auto"
 *     → slds-col (flex: 1)
 *   lightning-icon icon-name="utility:X"
 *     → <svg><use href="/utility-sprite.svg#X"/></svg>
 *   lightning-button-icon variant="bare" size="large"
 *     → slds-button slds-button_icon slds-button_icon-bare
 *   lightning-button-icon-stateful
 *     → slds-button slds-button_icon slds-button_icon-bare (same visual)
 *   lightning-button-menu
 *     → slds-button slds-button_icon slds-button_icon-bare (icon only, no dropdown for now)
 *   lightning-button-group
 *     → slds-button-group
 *   lightning-dynamic-icon type="waffle"
 *     → slds-icon-waffle_container + slds-icon-waffle with slds-r1…slds-r9
 *   lightning-avatar src="…" variant="circle"
 *     → <img class="slds-avatar slds-avatar_circle slds-avatar_medium">
 *   slds-context-bar__item + slds-is-active
 *     → active tab highlight
 */
import { useState } from 'react';
import { useNavigationStore } from '@/state/navigationStore';
import { AUTOMATION_DETAIL } from '@/data/automations';

// ─── SLDS utility sprite icon helper ─────────────────────────────────────────

function UIcon({
  name,
  size = 20,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`slds-button__icon ${className}`}
      aria-hidden="true"
      focusable="false"
      style={{ width: size, height: size }}
    >
      <use href={`/utility-sprite.svg#${name}`} />
    </svg>
  );
}

// ─── lightning-button-icon variant="bare" size="large" ────────────────────────

function BareIconBtn({
  icon,
  title,
  size = 20,
  extraClass = '',
  onClick,
}: {
  icon: string;
  title: string;
  size?: number;
  extraClass?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={`slds-button slds-button_icon slds-button_icon-bare slds-global-header__item-action ${extraClass}`}
      title={title}
      aria-label={title}
      onClick={onClick}
    >
      <UIcon name={icon} size={size} />
      <span className="slds-assistive-text">{title}</span>
    </button>
  );
}

// ─── Waffle (slds-icon-waffle_container) → shell/waffle/waffle.html ───────────

function WaffleButton({ title = 'Application launcher' }: { title?: string }) {
  return (
    <button
      type="button"
      className="slds-button slds-icon-waffle_container slds-context-bar__button"
      title={title}
      aria-label={title}
    >
      {/* 9 spans: slds-r1…slds-r9 — exact copy of waffle.html */}
      <span className="slds-icon-waffle">
        <span className="slds-r1" />
        <span className="slds-r2" />
        <span className="slds-r3" />
        <span className="slds-r4" />
        <span className="slds-r5" />
        <span className="slds-r6" />
        <span className="slds-r7" />
        <span className="slds-r8" />
        <span className="slds-r9" />
      </span>
      <span className="slds-assistive-text">{title}</span>
    </button>
  );
}

// ─── AppShell ─────────────────────────────────────────────────────────────────

export function AppShell({ children }: { children: React.ReactNode }) {
  const screen   = useNavigationStore((s) => s.screen);
  const navigate = useNavigationStore((s) => s.navigate);
  const [favActive, setFavActive] = useState(false);

  const isLanding = screen === 'landing';
  const isDetails = screen === 'details';

  return (
    <div className="app-shell">

      {/* ════════════════════════════════════════════════════════════════════
          GLOBAL HEADER  —  globalHeader.html
          <lightning-layout class="slds-global-header lightning-layout_custom"
                            horizontal-align="spread" vertical-align="center">
      ════════════════════════════════════════════════════════════════════ */}
      <header
        className="slds-global-header slds-grid slds-grid_align-spread slds-grid_vertical-align-center"
        role="banner"
      >

        {/* ── Left: Salesforce logo ──────────────────────────────────────
            lightning-icon icon-name="utility:salesforce1" size="large"
        ─────────────────────────────────────────────────────────────── */}
        <div className="slds-global-header__item">
          <button
            type="button"
            className="slds-button slds-button_icon slds-button_icon-bare"
            aria-label="Salesforce"
          >
            <UIcon name="salesforce1" size={30} className="slds-global-header__item-action" />
            <span className="slds-assistive-text">Salesforce</span>
          </button>
        </div>

        {/* ── Center: Search ─────────────────────────────────────────────
            lightning-input type="search" label="Search" variant="label-hidden"
            class="slds-container_small slds-container_center"
        ─────────────────────────────────────────────────────────────── */}
        <div className="slds-global-header__item slds-global-header__item_search" style={{ flex: 1 }}>
          <div className="slds-form-element slds-container_small slds-container_center">
            <div className="slds-form-element__control slds-input-has-icon slds-input-has-icon_left">
              <span
                className="slds-icon_container slds-input__icon slds-input__icon_left"
                aria-hidden="true"
              >
                <UIcon name="search" size={14} />
              </span>
              <input
                type="search"
                className="slds-input"
                placeholder="Search..."
                aria-label="Global search"
              />
            </div>
          </div>
        </div>

        {/* ── Right: icon tray ───────────────────────────────────────────
            lightning-layout vertical-align="center"
            Items (left→right per globalHeader.html):
              1. utility:agent_astro   – Agentforce
              2. button-group:
                 a. utility:favorite   – stateful toggle (lightning-button-icon-stateful)
                 b. utility:chevrondown – View Favorites (lightning-button-menu)
              3. utility:new           – Global Actions  (lightning-button-menu)
              4. utility:trailhead_alt – Guidance Center
              5. utility:help          – Salesforce Help (lightning-button-menu)
              6. utility:setup         – Setup
              7. utility:notification  – Notifications
              8. lightning-avatar      – User avatar
        ─────────────────────────────────────────────────────────────── */}
        <div className="slds-global-header__item">
          <div className="slds-grid slds-grid_vertical-align-center">

            {/* 1. Agentforce — lightning-button-icon utility:agent_astro variant="bare" size="large" */}
            <BareIconBtn
              icon="agent_astro"
              title="Agentforce"
              size={22}
              extraClass="slds-m-right_small"
            />

            {/* 2. Favorites group — lightning-button-group (stateful + menu) */}
            <div className="slds-button-group slds-m-horizontal_xx-small" role="group">
              {/* lightning-button-icon-stateful icon-name="utility:favorite" */}
              <button
                type="button"
                className={`slds-button slds-button_icon slds-button_icon-bare slds-global-header__item-action${favActive ? ' slds-is-selected' : ''}`}
                title="Toggle Favorites"
                aria-pressed={favActive}
                onClick={() => setFavActive((v) => !v)}
              >
                <UIcon
                  name={favActive ? 'favorite_alt' : 'favorite'}
                  size={17}
                />
                <span className="slds-assistive-text">Toggle Favorites</span>
              </button>
              {/* lightning-button-menu — View Favorites dropdown trigger */}
              <BareIconBtn icon="chevrondown" title="View Favorites" size={12} />
            </div>

            {/* 3. Global Actions — lightning-button-menu icon-name="utility:new" variant="container" */}
            <BareIconBtn icon="new" title="Global Actions" size={20} />

            {/* 4. Guidance Center — lightning-button-icon utility:trailhead_alt variant="bare" */}
            <BareIconBtn icon="trailhead_alt" title="Guidance Center" size={20} />

            {/* 5. Salesforce Help — lightning-button-menu icon-name="utility:help" variant="container" */}
            <BareIconBtn icon="help" title="Salesforce Help" size={20} />

            {/* 6. Setup — lightning-button-icon utility:settings variant="bare" */}
            <BareIconBtn icon="setup" title="Setup" size={20} extraClass="slds-m-right_small" />

            {/* 7. Notifications — lightning-button-icon utility:notification variant="bare" */}
            <BareIconBtn icon="notification" title="Notifications" size={20} />

            {/* 8. Avatar — lightning-avatar src="…" variant="circle"
                Using same avatar URL as the starter kit */}
            <div className="slds-p-left_small">
              <button
                type="button"
                className="slds-button slds-button_icon slds-button_icon-bare"
                aria-label="User profile"
                title="User"
              >
                <span className="slds-avatar slds-avatar_circle slds-avatar_medium">
                  <img
                    src="https://v1.lightningdesignsystem.com/assets/images/avatar2.jpg"
                    alt="User"
                    className="slds-avatar__initials"
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════════
          CONTEXT BAR (navigation)  —  globalNavigation.html
          <div class="slds-context-bar">
      ════════════════════════════════════════════════════════════════════ */}
      <div className="slds-context-bar">

        {/* ── Primary: waffle + app name ─────────────────────────────────
            shell/waffle/waffle.html + slds-context-bar__app-name
        ─────────────────────────────────────────────────────────────── */}
        <div className="slds-context-bar__primary">
          <div className="slds-context-bar__item slds-context-bar__dropdown-trigger slds-dropdown-trigger slds-dropdown-trigger_click slds-no-hover">

            {/* lightning-dynamic-icon type="waffle" → shell/waffle/waffle.html */}
            <div className="slds-context-bar__icon-action">
              <WaffleButton title="Application launcher" />
            </div>

            {/* App name: "Marketing" */}
            <span className="slds-context-bar__label-action slds-context-bar__app-name">
              <span className="slds-truncate" title="Marketing">Marketing</span>
            </span>
          </div>
        </div>

        {/* ── Secondary: nav tabs ────────────────────────────────────────
            <nav class="slds-context-bar__secondary">
              <ul class="slds-grid slds-container_fluid">
        ─────────────────────────────────────────────────────────────── */}
        <nav className="slds-context-bar__secondary" role="navigation" aria-label="App navigation">
          <ul className="slds-grid slds-container_fluid">

            {/* Marketing Data Studio tab */}
            <li className={`slds-context-bar__item${isLanding ? ' slds-is-active' : ''}`}>
              <a
                href="#"
                className="slds-context-bar__label-action"
                title="Marketing Data Studio"
                onClick={(e) => { e.preventDefault(); navigate('landing'); }}
              >
                {isLanding && (
                  <span className="slds-assistive-text">Current Page:</span>
                )}
                {/* Small inline icon (standard app icon, mimics starter kit icon in tabs) */}
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-flex', alignItems: 'center',
                    justifyContent: 'center', width: 16, height: 16,
                    borderRadius: 3, background: '#7c6fcd',
                    marginRight: 6, flexShrink: 0,
                  }}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" style={{ width: 9, height: 9 }}>
                    <path d="M2 4h12M2 8h8M2 12h10" stroke="white"
                      strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="slds-truncate" title="Marketing Data Studio">
                  Marketing Data Studio
                </span>
                {/* Chevron per starter kit tab design */}
                <UIcon name="chevrondown" size={12} className="slds-m-left_xx-small" />
              </a>
            </li>

            {/* Detail record tab — shown when navigating to a record */}
            {isDetails && (
              <li className="slds-context-bar__item slds-is-active">
                <span className="slds-context-bar__label-action">
                  <span className="slds-assistive-text">Current Page:</span>
                  <span
                    aria-hidden="true"
                    style={{
                      display: 'inline-flex', alignItems: 'center',
                      justifyContent: 'center', width: 16, height: 16,
                      borderRadius: 3, background: '#7c6fcd',
                      marginRight: 6, flexShrink: 0,
                    }}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true" style={{ width: 9, height: 9 }}>
                      <circle cx="8" cy="7" r="3.5" fill="white" opacity="0.9" />
                      <path d="M3 14c0-2.8 2.2-5 5-5s5 2.2 5 5"
                        stroke="white" strokeWidth="1.2" fill="none" />
                    </svg>
                  </span>
                  <span className="slds-truncate" title={AUTOMATION_DETAIL.name}>
                    {AUTOMATION_DETAIL.name.length > 30
                      ? AUTOMATION_DETAIL.name.slice(0, 30) + '…'
                      : AUTOMATION_DETAIL.name}
                  </span>
                  <UIcon name="chevrondown" size={12} className="slds-m-left_xx-small" />
                </span>
              </li>
            )}
          </ul>
        </nav>

        {/* ── Right: edit page icon (starter kit uses edit pen button) ── */}
        <div style={{ display: 'flex', alignItems: 'center', paddingRight: 8 }}>
          <BareIconBtn icon="edit" title="Edit page" size={14} />
        </div>
      </div>

      {/* ── Page content ─────────────────────────────────────────────────── */}
      <main className="app-shell__content">
        {children}
      </main>
    </div>
  );
}
