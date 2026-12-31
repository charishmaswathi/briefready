/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import type { BriefRecord, WorkspaceSettings } from './types/brief.ts';
import {
  clearAllBriefRecords,
  loadBriefRecords,
  loadWorkspaceSettings,
  saveBriefRecords,
  saveWorkspaceSettings,
} from './lib/storage.ts';
import { LandingPage } from './components/LandingPage.tsx';
import {
  WorkspaceShell,
  type WorkspaceSection,
} from './components/WorkspaceShell.tsx';
import { OverviewView } from './components/OverviewView.tsx';
import { RequestInputStudio } from './components/RequestInputStudio.tsx';
import { MyBriefsView } from './components/MyBriefsView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { AnalysisWorkbench } from './components/AnalysisWorkbench.tsx';

interface ParsedRoute {
  surface: 'landing' | 'workspace';
  section: WorkspaceSection;
  briefId: string | null;
}

function parseHashRoute(hash: string): ParsedRoute {
  const clean = hash.replace(/^#/, '').trim();
  if (!clean || clean === '/') {
    return { surface: 'landing', section: 'overview', briefId: null };
  }
  if (clean === '/workspace' || clean === '/workspace/overview') {
    return { surface: 'workspace', section: 'overview', briefId: null };
  }
  if (clean === '/workspace/new') {
    return { surface: 'workspace', section: 'new', briefId: null };
  }
  if (clean === '/workspace/briefs') {
    return { surface: 'workspace', section: 'briefs', briefId: null };
  }
  if (clean === '/workspace/settings') {
    return { surface: 'workspace', section: 'settings', briefId: null };
  }
  if (clean.startsWith('/workspace/brief/')) {
    const briefId = decodeURIComponent(clean.slice('/workspace/brief/'.length));
    if (briefId) {
      return { surface: 'workspace', section: 'detail', briefId };
    }
  }
  return { surface: 'landing', section: 'overview', briefId: null };
}

function buildHashRoute(
  surface: 'landing' | 'workspace',
  section: WorkspaceSection,
  briefId: string | null
): string {
  if (surface === 'landing') return '#/';
  if (section === 'detail' && briefId) {
    return `#/workspace/brief/${encodeURIComponent(briefId)}`;
  }
  if (section === 'new') return '#/workspace/new';
  if (section === 'briefs') return '#/workspace/briefs';
  if (section === 'settings') return '#/workspace/settings';
  return '#/workspace';
}

export default function App() {
  const [settings, setSettings] = useState<WorkspaceSettings>(() =>
    loadWorkspaceSettings()
  );
  const [briefs, setBriefs] = useState<BriefRecord[]>(() => loadBriefRecords());

  const initialRoute = useMemo<ParsedRoute>(() => {
    const parsed = parseHashRoute(window.location.hash);
    if (
      parsed.section === 'detail' &&
      parsed.briefId &&
      !loadBriefRecords().some((b) => b.id === parsed.briefId)
    ) {
      return { surface: 'landing', section: 'overview', briefId: null };
    }
    // Always open on the landing page when launching the app root or a stale Overview hash.
    if (
      parsed.surface === 'landing' ||
      parsed.section === 'overview'
    ) {
      return { surface: 'landing', section: 'overview', briefId: null };
    }
    return parsed;
  }, []);

  const [surface, setSurface] = useState<'landing' | 'workspace'>(initialRoute.surface);
  const [workspaceSection, setWorkspaceSection] = useState<WorkspaceSection>(
    initialRoute.section
  );
  const [activeBriefId, setActiveBriefId] = useState<string | null>(initialRoute.briefId);
  const [justAnalysedId, setJustAnalysedId] = useState<string | null>(null);
  const hasSyncedRouteRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveWorkspaceSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveBriefRecords(briefs);
  }, [briefs]);

  useEffect(() => {
    const targetHash = buildHashRoute(surface, workspaceSection, activeBriefId);
    if (!hasSyncedRouteRef.current) {
      hasSyncedRouteRef.current = true;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
      return;
    }
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, [surface, workspaceSection, activeBriefId]);

  useEffect(() => {
    const onHashOrPop = () => {
      const parsed = parseHashRoute(window.location.hash);
      setSurface(parsed.surface);
      setWorkspaceSection(parsed.section);
      setActiveBriefId(parsed.briefId);
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  const activeBrief = useMemo(
    () => briefs.find((b) => b.id === activeBriefId) || null,
    [briefs, activeBriefId]
  );

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleLaunchWorkspace = (initialView: 'overview' | 'new' = 'overview') => {
    setWorkspaceSection(initialView);
    setSurface('workspace');
    window.scrollTo({ top: 0 });
  };

  const handleAnalysisComplete = (record: BriefRecord) => {
    setBriefs((prev) => [record, ...prev]);
    setActiveBriefId(record.id);
    setJustAnalysedId(record.id);
    setWorkspaceSection('detail');
    window.scrollTo({ top: 0 });
  };

  const handleOpenBrief = (briefId: string) => {
    setActiveBriefId(briefId);
    setJustAnalysedId(null);
    setWorkspaceSection('detail');
    window.scrollTo({ top: 0 });
  };

  const handleUpdateBrief = (updated: BriefRecord) => {
    setBriefs((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDuplicateBrief = (briefId: string) => {
    const original = briefs.find((b) => b.id === briefId);
    if (!original) return;
    const now = new Date().toISOString();
    const copy: BriefRecord = {
      ...original,
      id: `br-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
      composedBrief: {
        ...original.composedBrief,
        projectTitle: `${original.composedBrief.projectTitle} (Copy)`,
      },
    };
    setBriefs((prev) => [copy, ...prev]);
  };

  const handleDeleteBrief = (briefId: string) => {
    setBriefs((prev) => prev.filter((b) => b.id !== briefId));
    if (activeBriefId === briefId) {
      setActiveBriefId(null);
      setJustAnalysedId(null);
      setWorkspaceSection('briefs');
    }
  };

  const handleClearAllBriefs = () => {
    clearAllBriefRecords();
    setBriefs([]);
    setActiveBriefId(null);
    setJustAnalysedId(null);
    setWorkspaceSection('overview');
  };

  const breadcrumbLabel = useMemo(() => {
    if (workspaceSection === 'detail' && activeBrief) {
      return activeBrief.composedBrief.projectTitle;
    }
    switch (workspaceSection) {
      case 'overview':
        return 'Overview';
      case 'new':
        return 'New Analysis';
      case 'briefs':
        return 'My Briefs';
      case 'settings':
        return 'Settings';
      default:
        return 'Overview';
    }
  }, [workspaceSection, activeBrief]);

  if (surface === 'landing') {
    return (
      <LandingPage
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        onLaunchWorkspace={handleLaunchWorkspace}
      />
    );
  }

  return (
    <WorkspaceShell
      activeSection={workspaceSection}
      briefCount={briefs.length}
      theme={settings.theme}
      breadcrumbLabel={breadcrumbLabel}
      onToggleTheme={toggleTheme}
      onNavigate={(sec) => {
        setJustAnalysedId(null);
        setWorkspaceSection(sec);
        window.scrollTo({ top: 0 });
      }}
      onBackToLanding={() => {
        setSurface('landing');
        window.scrollTo({ top: 0 });
      }}
    >
      {workspaceSection === 'overview' && (
        <OverviewView
          briefs={briefs}
          onNewAnalysis={() => setWorkspaceSection('new')}
          onOpenBrief={handleOpenBrief}
          onOpenArchive={() => setWorkspaceSection('briefs')}
        />
      )}

      {workspaceSection === 'new' && (
        <RequestInputStudio
          preparedBy={settings.preparedBy}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}

      {workspaceSection === 'briefs' && (
        <MyBriefsView
          briefs={briefs}
          settings={settings}
          onNewAnalysis={() => setWorkspaceSection('new')}
          onOpenBrief={handleOpenBrief}
          onDuplicateBrief={handleDuplicateBrief}
          onDeleteBrief={handleDeleteBrief}
        />
      )}

      {workspaceSection === 'settings' && (
        <SettingsView
          settings={settings}
          briefs={briefs}
          onUpdateSettings={setSettings}
          onClearAllBriefs={handleClearAllBriefs}
        />
      )}

      {workspaceSection === 'detail' && activeBrief && (
        <AnalysisWorkbench
          record={activeBrief}
          settings={settings}
          justAnalysed={justAnalysedId === activeBrief.id}
          onDismissBanner={() => setJustAnalysedId(null)}
          onUpdateRecord={handleUpdateBrief}
          onBackToArchive={() => {
            setJustAnalysedId(null);
            setWorkspaceSection('briefs');
          }}
        />
      )}
    </WorkspaceShell>
  );
}
