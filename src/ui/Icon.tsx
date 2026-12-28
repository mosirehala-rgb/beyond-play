import type { Hoverable } from '../route'
import './icons.css'

export type IconName = 'monitor' | 'projector' | 'handheld' | 'lab' | 'graph' | 'journal' | 'capsule' | 'blocks' | 'mechanics' | 'psych' | 'experience' | 'design' | 'gamify' | 'culture' | 'search' | 'heart' | 'back' | 'filter' | 'settings' | 'arrow' | 'check' | 'lock'
  | 'beginner' | 'advanced' | 'specialist' | 'book' | 'paper' | 'knowledge' | 'reference' | 'reset' | 'grid'

const devices: Record<Hoverable, IconName> = {
  learning: 'monitor', library: 'projector', cases: 'handheld', graph: 'graph',
  lab: 'lab', journal: 'journal', gacha: 'capsule',
}

export function DeviceIcon({ route }: { route: Hoverable }) {
  return <Icon name={devices[route]} />
}

export function Icon({ name }: { name: IconName }) {
  return <svg className="bp-icon" aria-hidden="true" focusable="false"><use href={'#bp-' + name} /></svg>
}

export function IconSymbols() {
  return <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
    <defs>
      <symbol id="bp-monitor" viewBox="0 0 64 64">
        <rect x="7" y="9" width="50" height="35" rx="5" className="soft-depth" transform="translate(0 2)"/>
        <rect x="7" y="8" width="50" height="35" rx="5"/>
        <rect x="10.5" y="11.5" width="43" height="27" rx="2.5" className="screen-fill"/>
        <path d="M14 31v-12h36v12l-10-7-9 8-7-4-10 6Z" className="pixel-bg"/>
        <g className="anim-screen">
        <rect x="15" y="19" width="7" height="5" rx=".8" className="accent"/>
        <path d="M24 23h7v-4h9v-4h6v17H24Z" className="accent"/>
        <rect x="15" y="34" width="33" height="1.5" rx=".75" className="screen-glow"/>
        </g>
        <rect x="28" y="40" width="8" height="1.2" rx=".6" className="muted-detail"/>
        <path d="M28 43h8l1.5 8h7a2 2 0 0 1 2 2v1H17v-1a2 2 0 0 1 2-2h7.5Z"/>
        <rect x="17" y="54" width="30" height="2" rx="1" className="soft-depth"/>
        </symbol>
      <symbol id="bp-projector" viewBox="0 0 64 64">
        <g className="anim-beam">
        <path d="M38 25 58 13v37L38 38Z" className="beam-fill"/>
        <path d="M40 28 58 20v23L40 35Z" className="beam-core"/>
        </g>
        <rect x="6" y="24" width="39" height="23" rx="5" className="soft-depth" transform="translate(0 2)"/>
        <rect x="6" y="23" width="39" height="23" rx="5"/>
        <rect x="9" y="26" width="34" height="4" rx="2" className="device-highlight"/>
        <circle cx="37" cy="34.5" r="8.5" className="steel-fill"/>
        <circle cx="37" cy="34.5" r="6.2"/>
        <circle cx="37" cy="34.5" r="4.3" className="accent"/>
        <circle cx="35.7" cy="33" r="1.35" className="icon-cutout"/>
        <g className="muted-detail">
        <rect x="11" y="33" width="13" height="1.4" rx=".7"/>
        <rect x="11" y="36" width="13" height="1.4" rx=".7"/>
        <rect x="11" y="39" width="8" height="1.4" rx=".7"/>
        </g>
        <rect x="11" y="45" width="5" height="3" rx="1"/>
        <rect x="35" y="45" width="5" height="3" rx="1"/>
        <rect x="14" y="20" width="14" height="3" rx="1.5" className="accent"/>
        </symbol>
      <symbol id="bp-handheld" viewBox="0 0 64 64">
        <rect x="4" y="13" width="56" height="38" rx="9" className="soft-depth" transform="translate(0 2)"/>
        <rect x="4" y="12" width="56" height="38" rx="9"/>
        <rect x="7" y="15" width="50" height="32" rx="7" className="device-highlight"/>
        <rect x="18" y="17" width="28" height="26" rx="3" className="screen-fill"/>
        <path d="M21 36 28 27l5 3 9-10v20H21Z" className="pixel-bg"/>
        <g className="anim-screen">
        <rect x="24" y="27" width="5" height="5" rx=".6" className="accent"/>
        <rect x="31" y="24" width="5" height="8" rx=".6" className="accent"/>
        <rect x="38" y="21" width="5" height="11" rx=".6" className="accent"/>
        </g>
        <path d="M10 27h4v-4h3v4h4v3h-4v4h-3v-4h-4Z" className="icon-cutout" transform="translate(-2 1) scale(.9)"/>
        <g className="anim-buttons">
        <circle cx="51" cy="24" r="3" className="accent"/>
        <circle cx="55" cy="31" r="2.5" className="icon-cutout"/>
        <circle cx="49" cy="36" r="2.3" className="muted-detail"/>
        </g>
        <rect x="25" y="45" width="5" height="1.7" rx=".85" className="muted-detail"/>
        <rect x="33" y="45" width="5" height="1.7" rx=".85" className="muted-detail"/>
        </symbol>
      <symbol id="bp-lab" viewBox="0 0 64 64">
        <rect x="6" y="11" width="52" height="43" rx="6" className="soft-depth" transform="translate(0 2)"/>
        <rect x="6" y="10" width="52" height="43" rx="6"/>
        <rect x="9.5" y="14" width="45" height="34" rx="3.5" className="steel-fill"/>
        <rect x="13" y="17.5" width="24" height="18" rx="2.5"/>
        <path d="M16 28h4l3-7 4 10 3-6h4v2h-3l-4 8-4-9-2 4h-5Z" className="accent anim-screen"/>
        <circle cx="46" cy="26" r="8"/>
        <circle cx="46" cy="26" r="6" className="device-highlight"/>
        <g className="anim-dial">
        <path d="M44.8 26 49 20.9l1.7 1.4-4.1 5.4z" className="accent"/>
        <circle cx="46" cy="26" r="1.7" className="icon-cutout"/>
        </g>
        <rect x="13" y="39" width="15" height="5" rx="1.5" className="icon-cutout"/>
        <rect x="14.5" y="40.5" width="7" height="2" rx="1" className="accent"/>
        <rect x="33" y="39" width="7" height="5" rx="1.2"/>
        <rect x="43" y="39" width="7" height="5" rx="1.2" className="accent"/>
        <rect x="12" y="53" width="7" height="3" rx="1.5"/>
        <rect x="45" y="53" width="7" height="3" rx="1.5"/>
        </symbol>
      <symbol id="bp-graph" viewBox="0 0 64 64">
        <rect x="7" y="8" width="50" height="47" rx="6" className="soft-depth" transform="translate(0 2)"/>
        <rect x="7" y="8" width="50" height="47" rx="6"/>
        <rect x="10.5" y="11.5" width="43" height="40" rx="3" className="screen-fill"/>
        <g className="anim-connections">
        <path d="M20 20h24v2.4H20zm-.8 1 14 23-2 1.2-14-23zM42 19l2 1.2-12 25-2.2-1zM20 43h24v2.4H20z" className="connection-fill"/>
        </g>
        <g className="anim-nodes">
        <rect x="14" y="15" width="12" height="12" rx="3" className="accent"/>
        <rect x="38" y="15" width="12" height="12" rx="3"/>
        <rect x="26" y="27" width="12" height="12" rx="3" className="accent"/>
        <rect x="14" y="39" width="12" height="9" rx="2.5"/>
        <rect x="38" y="39" width="12" height="9" rx="2.5" className="steel-fill"/>
        <circle cx="20" cy="21" r="2" className="icon-cutout"/>
        <circle cx="32" cy="33" r="1.8" className="icon-cutout"/>
        </g>
        </symbol>
      <symbol id="bp-journal" viewBox="0 0 64 64">
        <rect x="14" y="7" width="38" height="50" rx="5" className="soft-depth" transform="translate(0 2)"/>
        <rect x="13" y="6" width="38" height="49" rx="5"/>
        <rect x="18" y="9.5" width="30" height="42" rx="3" className="screen-fill"/>
        <path d="M19 9.5h4v42h-4z" className="steel-fill"/>
        <rect x="9" y="13" width="12" height="4" rx="2"/>
        <rect x="9" y="23" width="12" height="4" rx="2"/>
        <rect x="9" y="33" width="12" height="4" rx="2"/>
        <rect x="9" y="43" width="12" height="4" rx="2"/>
        <g className="anim-bookmark">
        <path d="M37 9.5h7v19l-3.5-3-3.5 3Z" className="accent"/>
        </g>
        <rect x="26" y="15" width="8" height="4" rx="1.5"/>
        <rect x="26" y="32" width="17" height="2.1" rx="1" className="connection-fill"/>
        <rect x="26" y="38" width="17" height="2.1" rx="1" className="connection-fill"/>
        <rect x="26" y="44" width="11" height="2.1" rx="1" className="connection-fill"/>
        </symbol>
      <symbol id="bp-capsule" viewBox="0 0 64 64">
        <rect x="16" y="7" width="32" height="29" rx="7" className="steel-fill"/>
        <rect x="19" y="10" width="26" height="24" rx="5" className="screen-fill"/>
        <g className="anim-capsules">
        <g transform="rotate(-17 26 23)">
        <circle cx="26" cy="23" r="6" className="accent"/>
        <path d="M20 23a6 6 0 0 0 12 0Z" className="icon-cutout"/>
        </g>
        <g transform="rotate(25 38 18)">
        <circle cx="38" cy="18" r="5.4"/>
        <path d="M32.6 18a5.4 5.4 0 0 0 10.8 0Z" className="steel-fill"/>
        </g>
        <circle cx="37" cy="29" r="5.5" className="accent"/>
        <path d="M31.5 29a5.5 5.5 0 0 0 11 0Z" className="icon-cutout"/>
        </g>
        <rect x="16" y="6" width="32" height="4" rx="2"/>
        <rect x="13" y="34" width="38" height="22" rx="5" className="soft-depth" transform="translate(0 2)"/>
        <rect x="13" y="33" width="38" height="22" rx="5"/>
        <rect x="17" y="36" width="30" height="15" rx="3" className="device-highlight"/>
        <circle cx="26" cy="43" r="5.5" className="steel-fill"/>
        <g className="anim-knob">
        <rect x="22.2" y="41.5" width="7.6" height="3" rx="1.5" className="accent"/>
        </g>
        <rect x="36" y="40" width="9" height="9" rx="2" className="icon-cutout"/>
        <rect x="38" y="44.5" width="5" height="2" rx="1" className="accent"/>
        </symbol>
      <symbol id="bp-blocks" viewBox="0 0 64 64">
        <g className="anim-block-a">
        <path d="M32 5 48 13v18l-16 8-16-8V13Z"/>
        <path d="M32 5 48 13l-16 8-16-8Z" className="accent"/>
        <path d="M32 21 48 13v18l-16 8Z" className="steel-fill"/>
        <path d="m20 15 11 5.5v15L20 30Z" className="device-highlight"/>
        </g>
        <g className="anim-block-b">
        <path d="m16 32 13 7v14l-13 7-13-7V39Z"/>
        <path d="m16 32 13 7-13 7-13-7Z" className="steel-fill"/>
        <path d="M16 46l13-7v14l-13 7Z" className="device-highlight"/>
        </g>
        <g className="anim-block-c">
        <path d="m48 32 13 7v14l-13 7-13-7V39Z"/>
        <path d="m48 32 13 7-13 7-13-7Z" className="steel-fill"/>
        <path d="M48 46l13-7v14l-13 7Z" className="device-highlight"/>
        </g>
        </symbol>
      <symbol id="bp-mechanics" viewBox="0 0 64 64">
        <g className="anim-gear">
        <path d="M28 6h8l1.5 7 6 2.5 6.1-4 5.7 5.7-4 6.1 2.5 6L61 31v8l-7.2 1.5-2.5 6 4 6.1-5.7 5.7-6.1-4-6 2.5L36 64h-8l-1.5-7.2-6-2.5-6.1 4-5.7-5.7 4-6.1-2.5-6L3 39v-8l7.2-1.7 2.5-6-4-6.1 5.7-5.7 6.1 4 6-2.5Z" transform="translate(4 -1) scale(.87)"/>
        <circle cx="32" cy="29.5" r="14" className="steel-fill"/>
        <circle cx="32" cy="29.5" r="8.5" className="icon-cutout"/>
        <path d="M28 27h8v5h-8z" className="accent"/>
        </g>
        <g className="anim-orbit">
        <path d="M12 47a26 26 0 0 0 38-1l-2.5-2.5 9.5-1.5-1.5 9.5-2.7-2.7A30 30 0 0 1 8 49Z" className="accent"/>
        </g>
        </symbol>
      <symbol id="bp-psych" viewBox="0 0 64 64">
        <path d="M18 54V43C8 38 5 30 7 22 10 9 22 4 34 6c12 2 20 11 20 24l5 9h-10v15Z"/>
        <path d="M16 29c0-9 6-15 15-15 10 0 16 6 16 13 0 8-6 12-13 12h-6l-5 5v-8c-4-1-7-3-7-7Z" className="steel-fill"/>
        <g className="anim-nodes">
        <rect x="21" y="19" width="11" height="10" rx="3" className="accent"/>
        <rect x="33" y="22" width="10" height="10" rx="3"/>
        <rect x="25" y="29" width="10" height="9" rx="3" className="screen-fill"/>
        <path d="M28 21h3v5h-3zm8 4h3v4h-3z" className="icon-cutout"/>
        </g>
        </symbol>
      <symbol id="bp-experience" viewBox="0 0 64 64">
        <rect x="6" y="10" width="52" height="44" rx="7" className="soft-depth" transform="translate(0 2)"/>
        <rect x="6" y="9" width="52" height="44" rx="7"/>
        <rect x="10" y="17" width="44" height="32" rx="3.5" className="screen-fill"/>
        <circle cx="13" cy="13.5" r="1.5" className="accent"/>
        <rect x="17" y="12" width="13" height="2.5" rx="1.25" className="muted-detail"/>
        <g className="anim-wave">
        <path d="M14 33h8l5-11 7 21 6-13h10v3h-8l-8 15-7-18-3 6H14Z" className="accent"/>
        </g>
        <rect x="14" y="44" width="15" height="1.5" rx=".75" className="connection-fill"/>
        </symbol>
      <symbol id="bp-design" viewBox="0 0 64 64">
        <rect x="8" y="6" width="39" height="50" rx="5" className="soft-depth" transform="translate(0 2)"/>
        <rect x="8" y="5" width="39" height="50" rx="5"/>
        <rect x="12" y="9" width="31" height="42" rx="2.5" className="screen-fill"/>
        <g className="connection-fill">
        <rect x="17" y="15" width="21" height="2" rx="1"/>
        <rect x="17" y="23" width="21" height="2" rx="1"/>
        <rect x="17" y="31" width="12" height="2" rx="1"/>
        <rect x="17" y="39" width="8" height="2" rx="1"/>
        <rect x="17" y="15" width="1.5" height="31" rx=".75"/>
        <rect x="25" y="15" width="1.5" height="24" rx=".75"/>
        </g>
        <g className="anim-pencil">
        <path d="m30 41 22-23 8 7-23 23-10 3Z" className="accent"/>
        <path d="m52 18 3-3a3 3 0 0 1 4.2 0l2.8 2.6a3 3 0 0 1 0 4.2L60 25Z" className="steel-fill"/>
        <path d="M30 41l7 7-10 3Z" className="screen-fill"/>
        <path d="m28 47 3 3-4 1z"/>
        </g>
        </symbol>
      <symbol id="bp-gamify" viewBox="0 0 64 64">
        <g className="anim-module-a">
        <rect x="7" y="8" width="31" height="31" rx="6"/>
        <rect x="10" y="11" width="25" height="25" rx="4" className="device-highlight"/>
        <path d="M15 21h8v-8h4v8h8v4h-8v8h-4v-8h-8Z" className="icon-cutout"/>
        </g>
        <g className="anim-module-b">
        <rect x="26" y="25" width="31" height="31" rx="6" className="steel-fill"/>
        <rect x="29" y="28" width="25" height="25" rx="4" className="screen-fill"/>
        <rect x="34" y="34" width="15" height="3" rx="1.5"/>
        <rect x="34" y="40" width="15" height="3" rx="1.5"/>
        <rect x="34" y="46" width="10" height="3" rx="1.5"/>
        </g>
        <rect x="26" y="25" width="12" height="14" rx="3" className="accent anim-link"/>
        </symbol>
      <symbol id="bp-culture" viewBox="0 0 64 64">
        <g className="anim-orbit">
        <path d="M32 5 55 18v27L32 58 9 45V18Z"/>
        <path d="M32 5 55 18l-23 13L9 18Z" className="steel-fill"/>
        <path d="M32 31 55 18v27L32 58Z" className="accent"/>
        <path d="M13 20 29 29v6l-16-9Zm0 11 16 9v6l-16-9Z" className="device-highlight"/>
        <path d="m35 32 16-9v4l-16 9Zm0 10 16-9v4l-16 9Z" className="screen-fill"/>
        <rect x="24" y="14" width="16" height="4" rx="2" className="screen-fill" transform="rotate(29 32 16)"/>
        </g>
        <g className="anim-nodes">
        <circle cx="9" cy="18" r="3.2" className="accent"/>
        <circle cx="55" cy="18" r="3.2"/>
        <circle cx="32" cy="58" r="3.2" className="steel-fill"/>
        </g>
        </symbol>
      <symbol id="bp-search" viewBox="0 0 32 32">
        <path fillRule="evenodd" d="M13.5 3a10.5 10.5 0 1 0 6.2 19l7.3 7.3a1.8 1.8 0 0 0 2.5-2.5l-7.3-7.3A10.5 10.5 0 0 0 13.5 3Zm0 3.5a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z"/>
        </symbol>
      <symbol id="bp-heart" viewBox="0 0 32 32">
        <path className="heart" d="M16 27.8a2 2 0 0 1-1.5-.7L5.4 17.6C.8 13 2.3 5.1 8.8 4.8c3-.2 5.3 1.4 7.2 3.7 1.9-2.3 4.2-3.9 7.2-3.7 6.5.3 8 8.2 3.4 12.8l-9.1 9.5a2 2 0 0 1-1.5.7Z"/>
        </symbol>
      <symbol id="bp-back" viewBox="0 0 32 32">
        <path d="M26.7 14.1H10.3l7.2-7.2-2.6-2.6L3 16l11.9 11.7 2.6-2.6-7.2-7.2h16.4a1.9 1.9 0 1 0 0-3.8Z"/>
        </symbol>
      <symbol id="bp-filter" viewBox="0 0 32 32">
        <path d="M2 6h28v4H2zM7 14h18v4H7zM12 22h8v4h-8z"/>
        <rect x="7" y="4" width="6" height="8" rx="1" className="accent"/>
        <rect x="18" y="12" width="6" height="8" rx="1" className="accent"/>
        </symbol>
      <symbol id="bp-settings" viewBox="0 0 32 32">
        <path d="M5 2h4v28H5zM14 2h4v28h-4zM23 2h4v28h-4z"/>
        <rect x="2" y="8" width="10" height="7" rx="1" className="accent"/>
        <rect x="11" y="19" width="10" height="7" rx="1" className="accent"/>
        <rect x="20" y="5" width="10" height="7" rx="1" className="accent"/>
        </symbol>
      <symbol id="bp-arrow" viewBox="0 0 32 32">
        <path d="M5.3 14.1h16.4l-7.2-7.2 2.6-2.6L29 16 17.1 27.7l-2.6-2.6 7.2-7.2H5.3a1.9 1.9 0 1 1 0-3.8Z"/>
        </symbol>
      <symbol id="bp-check" viewBox="0 0 32 32">
        <path d="m6 16 7 7L26 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      </symbol>
      <symbol id="bp-beginner" viewBox="0 0 32 32">
        <path d="M15 27v-9C7 18 3 14 3 7c8 0 13 3 14 9 0-8 5-12 13-12 0 8-4 13-12 14v9Z"/>
        <rect x="7" y="24" width="19" height="5" rx="2" className="accent"/>
      </symbol>
      <symbol id="bp-advanced" viewBox="0 0 32 32">
        <rect x="3" y="19" width="7" height="10" rx="2" className="steel-fill"/>
        <rect x="12" y="12" width="7" height="17" rx="2"/>
        <path d="M21 29V10h-4l8-8 7 8h-4v19Z" className="accent"/>
      </symbol>
      <symbol id="bp-specialist" viewBox="0 0 32 32">
        <circle cx="15" cy="17" r="13"/><circle cx="15" cy="17" r="9" className="icon-cutout"/>
        <circle cx="15" cy="17" r="5" className="accent"/>
        <path d="m15 17 9-9V5l5-4v3h3l-5 6h-3l-8 8Z"/>
      </symbol>
      <symbol id="bp-book" viewBox="0 0 32 32">
        <path d="M3 5Q9 3 15 7v21q-6-4-12-2ZM29 5q-6-2-12 2v21q6-4 12-2Z"/>
        <path d="M20 4h6v13l-3-2-3 2Z" className="accent"/>
      </symbol>
      <symbol id="bp-paper" viewBox="0 0 32 32">
        <path d="M5 2h15l7 7v21H5Z"/><path d="M19 2v9h8Z" className="steel-fill"/>
        <path d="M10 16h12m-12 5h9" stroke="var(--surface)" strokeWidth="2.5"/>
      </symbol>
      <symbol id="bp-knowledge" viewBox="0 0 32 32">
        <rect x="3" y="4" width="26" height="24" rx="4"/>
        <rect x="7" y="8" width="8" height="8" rx="1" className="accent"/>
        <path d="M18 10h7m-7 5h7M7 21h18" stroke="var(--surface)" strokeWidth="2"/>
      </symbol>
      <symbol id="bp-reference" viewBox="0 0 32 32">
        <path d="M2 9V6q0-2 2-2h9l4 4h10q2 0 2 2v2H4Z" className="accent"/>
        <path d="M2 10h28l-2 17H4Z"/><rect x="8" y="15" width="10" height="3" rx="1" className="icon-cutout"/>
      </symbol>
      <symbol id="bp-reset" viewBox="0 0 32 32">
        <path d="M6 14a11 11 0 1 1 2 10M5 5v10h10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      </symbol>
      <symbol id="bp-grid" viewBox="0 0 32 32">
        <rect x="3" y="3" width="11" height="11" rx="3"/><rect x="18" y="3" width="11" height="11" rx="3"/>
        <rect x="3" y="18" width="11" height="11" rx="3"/><rect x="18" y="18" width="11" height="11" rx="3"/>
      </symbol>
      <symbol id="bp-lock" viewBox="0 0 32 32">
        <path fillRule="evenodd" d="M8 13V9a8 8 0 0 1 16 0v4h4v16H4V13Zm4 0h8V9a4 4 0 0 0-8 0Zm2 5v7h4v-7Z"/>
        </symbol>
    </defs>
  </svg>
}
