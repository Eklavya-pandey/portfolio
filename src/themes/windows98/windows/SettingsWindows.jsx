import React from 'react';
import Window from '../components/Window';
import Button from '../components/Button';
import { CheckboxCheck, ControlPanelIconSmall, TaskbarIconSmall } from '../components/Icons';

const COLORS = [
  { name: 'Teal', value: '#008080' },
  { name: 'Navy', value: '#000080' },
  { name: 'Plum', value: '#5A2A5A' },
  { name: 'Forest', value: '#2F5D3A' },
  { name: 'Brick', value: '#7A3B2E' },
  { name: 'Black', value: '#000000' },
];

const FONT = "var(--win-font, 'W95FA', 'MS Sans Serif', Tahoma, sans-serif)";

function Group({ title, children }) {
  return (
    <fieldset
      style={{
        margin: 0,
        padding: '8px 12px 12px',
        minWidth: 0,
        border: '1px solid #808080',
        boxShadow: '1px 1px 0 #FFFFFF, inset 1px 1px 0 #FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <legend style={{ padding: '0 4px' }}>{title}</legend>
      {children}
    </fieldset>
  );
}

function Check({ checked, onChange, children }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        minHeight: '24px',
        padding: '0 2px',
        border: 'none',
        background: 'transparent',
        color: '#000000',
        font: 'inherit',
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      <span
        style={{
          width: '13px',
          height: '13px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#FFFFFF',
          boxShadow:
            '1px 1px 0 #808080 inset, -1px -1px 0 white inset, 2px 2px 0 black inset, -2px -2px 0 #DFDFDF inset',
        }}
      >
        {checked && <CheckboxCheck />}
      </span>
      {children}
    </button>
  );
}

function SettingsShell({ children, onClose, ...windowProps }) {
  return (
    <Window
      defaultWidth={340}
      defaultHeight="auto"
      hasMenu={false}
      isDialog
      onClose={onClose}
      {...windowProps}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          padding: '12px',
          background: '#C0C0C0',
          color: '#000000',
          fontFamily: FONT,
          fontSize: '12px',
        }}
      >
        {children}
        <Button onClick={onClose} preferred style={{ alignSelf: 'flex-end', width: '75px' }}>
          OK
        </Button>
      </div>
    </Window>
  );
}

export function ControlPanelWindow({ settings, onChange, onTestSound, onOpenSystem, onOpenTaskbar, ...rest }) {
  return (
    <SettingsShell id="control-panel-window" title="Control Panel" icon={<ControlPanelIconSmall />} {...rest}>
      <Group title="Desktop colour">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={settings.color === c.value}
              onClick={() => onChange({ color: c.value })}
              style={{
                width: '36px',
                height: '28px',
                padding: 0,
                border: '2px solid #C0C0C0',
                outline: settings.color === c.value ? '2px solid #000000' : '1px solid #808080',
                background: c.value,
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      </Group>
      <Group title="Sounds">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <Check checked={settings.sounds} onChange={(sounds) => onChange({ sounds })}>
            Play Windows sounds
          </Check>
          <Button onClick={onTestSound} disabled={!settings.sounds} style={{ width: '75px' }}>
            Test
          </Button>
        </div>
      </Group>
      <Group title="More settings">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Button onClick={onOpenTaskbar}>Taskbar...</Button>
          <Button onClick={onOpenSystem}>System...</Button>
        </div>
      </Group>
    </SettingsShell>
  );
}

export function TaskbarPropertiesWindow({ settings, onChange, ...rest }) {
  return (
    <SettingsShell id="taskbar-properties-window" title="Taskbar Properties" icon={<TaskbarIconSmall />} {...rest}>
      <Group title="Taskbar">
        <Check checked={settings.showClock} onChange={(showClock) => onChange({ showClock })}>
          Show clock
        </Check>
        <Check checked={settings.clock24} onChange={(clock24) => onChange({ clock24 })}>
          Use 24-hour time
        </Check>
      </Group>
      <Group title="Start menu">
        <Check checked={settings.showBanner} onChange={(showBanner) => onChange({ showBanner })}>
          Show the &quot;Naveen 96&quot; banner
        </Check>
      </Group>
    </SettingsShell>
  );
}
