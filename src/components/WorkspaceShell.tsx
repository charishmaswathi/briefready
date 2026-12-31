import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  FileStack,
  LayoutGrid,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PlusSquare,
  Settings,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';

export type WorkspaceSection = 'overview' | 'new' | 'briefs' | 'settings' | 'detail';

interface WorkspaceShellProps {
  activeSection: WorkspaceSection;
  briefCount: number;
  theme: 'light' | 'dark';
  breadcrumbLabel: string;
  onToggleTheme: () => void;
  onNavigate: (section: Exclude<WorkspaceSection, 'detail'>) => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: Exclude<WorkspaceSection, 'detail'>;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'new', label: 'New Analysis', icon: PlusSquare },
  { id: 'briefs', label: 'My Briefs', icon: FileStack },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const SIDEBAR_PREF_KEY = 'briefready_sidebar_collapsed_v1';

export function WorkspaceShell({
  activeSection,
  briefCount,
  theme,
  breadcrumbLabel,
  onToggleTheme,
  onNavigate,
  onBackToLanding,
  children,
}: WorkspaceShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_PREF_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_PREF_KEY, String(collapsed));
    } catch {
      // Ignore storage errors in private browsing.
    }
  }, [collapsed]);

  const handleSelectNav = (id: Exclude<WorkspaceSection, 'detail'>) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-ivory dark:bg-charcoal text-navy dark:text-ivory flex overflow-x-clip">
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:flex shrink-0 flex-col justify-between border-r border-navy/10 dark:border-ivory/10 bg-white/85 dark:bg-charcoal-surface/80 backdrop-blur-sm py-5 sticky top-0 h-screen transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[76px] px-3' : 'w-[252px] px-4'
        }`}
      >
        <div className="space-y-7">
          {/* Brand + Collapse Control */}
          <div
            className={`flex items-center ${
              collapsed ? 'flex-col gap-3 justify-center' : 'justify-between px-2'
            }`}
          >
            <BrandLogo compact={collapsed} onClick={onBackToLanding} />
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-md text-navy/50 dark:text-ivory/50 hover:text-navy dark:hover:text-ivory hover:bg-navy/5 dark:hover:bg-ivory/10 transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Workspace navigation" className="space-y-1">
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[11px] font-medium text-muted-grey dark:text-ivory/45">
                Studio
              </p>
            )}
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeSection === item.id ||
                (activeSection === 'detail' && item.id === 'briefs');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  className={`group w-full flex items-center rounded-md text-sm font-medium transition-all duration-150 cursor-pointer ${
                    collapsed
                      ? 'justify-center p-2.5'
                      : 'justify-between gap-3 px-3 py-2.5'
                  } ${
                    isActive
                      ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy shadow-[0_1px_2px_rgba(16,24,40,0.12)]'
                      : 'text-navy/70 dark:text-ivory/70 hover:bg-ivory dark:hover:bg-charcoal-elevated hover:text-navy dark:hover:text-ivory'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon className="w-[17px] h-[17px] shrink-0" strokeWidth={isActive ? 2.1 : 1.75} />
                    {!collapsed && <span>{item.label}</span>}
                  </span>
                  {!collapsed && item.id === 'briefs' && briefCount > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive
                          ? 'text-ivory/80 dark:text-navy/80'
                          : 'text-muted-grey dark:text-ivory/45'
                      }`}
                    >
                      {briefCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Section */}
        <div
          className={`pt-4 border-t border-navy/10 dark:border-ivory/10 ${
            collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2.5 px-2'
          }`}
        >
          {!collapsed && (
            <p className="text-xs text-muted-grey dark:text-ivory/50 leading-relaxed">
              Less guessing. More building.
            </p>
          )}
          <button
            type="button"
            onClick={onBackToLanding}
            title={collapsed ? 'Back to overview page' : undefined}
            aria-label="Back to overview page"
            className={`inline-flex items-center gap-2 text-xs font-medium text-navy/70 dark:text-ivory/70 hover:text-navy dark:hover:text-lime-accent transition-colors cursor-pointer ${
              collapsed ? 'p-2 rounded-md hover:bg-ivory dark:hover:bg-charcoal-elevated' : ''
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Landing page</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy/45 dark:bg-black/65 backdrop-blur-[2px] transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] bg-white dark:bg-charcoal-surface border-r border-navy/12 dark:border-ivory/12 p-5 flex flex-col justify-between h-full shadow-2xl">
            <div className="space-y-7">
              <div className="flex items-center justify-between px-1">
                <BrandLogo onClick={onBackToLanding} />
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-md border border-navy/12 dark:border-ivory/15 hover:bg-ivory dark:hover:bg-charcoal cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav aria-label="Mobile workspace navigation" className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activeSection === item.id ||
                    (activeSection === 'detail' && item.id === 'briefs');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-navy text-ivory dark:bg-lime-accent dark:text-navy'
                          : 'text-navy/75 dark:text-ivory/75 hover:bg-ivory dark:hover:bg-charcoal'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-[17px] h-[17px]" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'briefs' && briefCount > 0 && (
                        <span className="font-mono text-xs tabular-nums">{briefCount}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-4 border-t border-navy/10 dark:border-ivory/10 px-1">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBackToLanding();
                }}
                className="inline-flex items-center gap-2 text-xs font-medium text-navy/75 dark:text-ivory/75 hover:text-navy dark:hover:text-lime-accent cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to landing page</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="no-print sticky top-0 z-20 h-16 border-b border-navy/10 dark:border-ivory/10 bg-ivory/90 dark:bg-charcoal/90 backdrop-blur-md px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 border border-navy/12 dark:border-ivory/15 bg-white dark:bg-charcoal-surface rounded-md cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-muted-grey dark:text-ivory/50 min-w-0">
              <span className="hidden sm:inline whitespace-nowrap">Clarity Studio</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-navy dark:text-ivory truncate max-w-[180px] sm:max-w-[380px] md:max-w-[520px]">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            {activeSection !== 'new' && (
              <button
                type="button"
                onClick={() => onNavigate('new')}
                className="px-4 py-2 text-xs font-semibold bg-navy text-ivory dark:bg-lime-accent dark:text-navy hover:opacity-90 rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-opacity"
              >
                New Analysis
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 min-w-0 px-4 py-7 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
