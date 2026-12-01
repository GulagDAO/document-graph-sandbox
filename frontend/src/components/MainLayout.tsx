import { useState } from 'react';
import { Network, Settings, LogOut, Menu, X, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useIsCallerAdmin } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import AdminPanel from './AdminPanel';
import DocumentLibraryPage from '../pages/DocumentLibraryPage';
import GraphEditorPage from '../pages/GraphEditorPage';
import ErrorBoundary from './ErrorBoundary';

type View = 'graphEditor' | 'library' | 'admin';

export default function MainLayout() {
  const [currentView, setCurrentView] = useState<View>('graphEditor');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const navItems = [
    { id: 'graphEditor' as View, label: 'Graph Editor', icon: Network },
    { id: 'library' as View, label: 'Document Library', icon: Library },
    ...(isAdmin ? [{ id: 'admin' as View, label: 'Admin', icon: Settings }] : []),
  ];

  // Show loading state while profile is being fetched
  if (profileLoading || adminLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading application...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/70">
              <Network className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Document Graph Sandbox</h1>
              <p className="text-xs text-muted-foreground">Visualize & Connect Knowledge</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={currentView === item.id ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView(item.id)}
                className="gap-2"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {userProfile && (
              <div className="hidden flex-col items-end md:flex">
                <span className="text-sm font-medium text-foreground">{userProfile.name}</span>
                <span className="text-xs text-muted-foreground">{isAdmin ? 'Admin' : 'User'}</span>
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-card p-4 md:hidden">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentView === item.id ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => {
                    setCurrentView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full justify-start gap-2"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content with Error Boundary */}
      <main className="flex-1 overflow-hidden">
        <ErrorBoundary>
          {currentView === 'graphEditor' && <GraphEditorPage />}
          {currentView === 'library' && <DocumentLibraryPage />}
          {currentView === 'admin' && isAdmin && <AdminPanel />}
        </ErrorBoundary>
      </main>
    </div>
  );
}
