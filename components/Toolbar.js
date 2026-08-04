import Wordmark from '@/components/Wordmark';
import InfoPopover from '@/components/InfoPopover';
import { SidebarIcon, MoonIcon, SettingsIcon } from '@/components/Icons';

// Fixed to the viewport corners rather than sitting in the centered stack, so
// it reads as chrome rather than app content. Icons only, no borders, no
// backgrounds, 8px padding for a roughly 35px hit area.
export default function Toolbar({
  onToggleSidebar,
  info,
  onOpenInfo,
  onCloseInfo,
  onToggleInfo,
  onCycleTheme,
  onOpenSettings
}) {
  return (
    <>
      <div className="toolbar-left">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          title="History"
        >
          <SidebarIcon />
        </button>
        <Wordmark />
      </div>
      <div className="toolbar-right">
        <div className="toolbar-right-inner">
          <InfoPopover open={info} onOpen={onOpenInfo} onClose={onCloseInfo} onToggle={onToggleInfo} />
          <button
            type="button"
            className="icon-btn"
            onClick={onCycleTheme}
            aria-label="Toggle theme"
            title="Theme"
          >
            <MoonIcon />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
            title="Settings"
          >
            <SettingsIcon />
          </button>
        </div>
      </div>
    </>
  );
}
