/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { ToastContainer } from './components/common/ToastContainer';
import { ConfirmationModal } from './components/common/ConfirmationModal';
import { SearchPaletteModal } from './components/common/SearchPaletteModal';
import { QuickActionModal } from './components/common/QuickActionModal';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { VerificationModal } from './components/common/VerificationModal';
import { FormModal } from './components/common/FormModal';

// Views
import { CommandCenterView } from './components/dashboard/CommandCenterView';
import { BusinessListView } from './components/businesses/BusinessListView';
import { ProjectListView } from './components/projects/ProjectListView';
import { TaskListView } from './components/tasks/TaskListView';
import { IssueListView } from './components/issues/IssueListView';
import { VisitListView } from './components/visits/VisitListView';
import { ActionPlanListView } from './components/action-plans/ActionPlanListView';
import { OwnerDecisionListView } from './components/owner-decisions/OwnerDecisionListView';
import { OwnerReportView } from './components/reports/OwnerReportView';
import { ActivityLogView } from './components/activity-log/ActivityLogView';
import { ManagerProfileView } from './components/managers/ManagerProfileView';
import { CalendarView } from './components/calendar/CalendarView';

const MainLayout: React.FC = () => {
  const { currentMenu } = useApp();

  const renderCurrentView = () => {
    switch (currentMenu) {
      case 'command-center':
        return <CommandCenterView />;
      case 'businesses':
        return <BusinessListView />;
      case 'projects':
        return <ProjectListView />;
      case 'tasks':
        return <TaskListView />;
      case 'operations':
        return <VisitListView />;
      case 'issues':
        return <IssueListView />;
      case 'visits':
        return <VisitListView />;
      case 'action-plans':
        return <ActionPlanListView />;
      case 'owner-decisions':
        return <OwnerDecisionListView />;
      case 'reports':
        return <OwnerReportView />;
      case 'calendar':
        return <CalendarView />;
      case 'managers':
      case 'settings':
        return <ManagerProfileView />;
      case 'activity-log':
        return <ActivityLogView />;
      default:
        return <CommandCenterView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Global Header */}
      <Header />

      {/* Main Workspace Area */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Left Sticky Sidebar for Desktop */}
        <Sidebar />

        {/* Dynamic Center/Right Content View */}
        <main
          id="main-content-viewport"
          className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-24 md:pb-12"
        >
          {renderCurrentView()}
        </main>
      </div>

      {/* Bottom Navigation for Mobile */}
      <BottomNav />

      {/* Global Modals & Overlays */}
      <ToastContainer />
      <ConfirmationModal />
      <SearchPaletteModal />
      <QuickActionModal />
      <NotificationDrawer />
      <VerificationModal />
      <FormModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
