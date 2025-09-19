import React, { useState, useEffect } from 'react';
import { BarChart3, Map, List, Settings, Bell, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AdminDashboard } from './AdminDashboard';
import { ReportMap } from './ReportMap';
import { ReportList } from '../citizen/ReportList';
import { AdminReportDetail } from './AdminReportDetail';
import { useSocket } from '@/hooks/useSocket';
import { useToast } from '@/hooks/use-toast';

const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'map', label: 'Map View', icon: Map },
  { id: 'reports', label: 'All Reports', icon: List },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminApp() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedReport, setSelectedReport] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);
  
  const { joinAdmin, onReportCreated, onReportStatusChanged } = useSocket();
  const { toast } = useToast();

  useEffect(() => {
    // Join admin room for real-time updates
    joinAdmin();

    // Listen for new reports
    const handleNewReport = (report) => {
      const newNotification = {
        id: Date.now(),
        title: 'New Report Submitted',
        message: `New ${report.category} report: "${report.title}"`,
        timestamp: new Date(),
        reportId: report._id,
        type: 'new'
      };
      
      setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep last 10
      setHasNewNotifications(true);
      
      toast({
        title: "New Report",
        description: newNotification.message
      });
    };

    // Listen for status changes
    const handleStatusChange = (data) => {
      const newNotification = {
        id: Date.now(),
        title: 'Report Status Changed',
        message: `Report "${data.report.title}" status changed to ${data.newStatus}`,
        timestamp: new Date(),
        reportId: data.reportId,
        type: 'status'
      };
      
      setNotifications(prev => [newNotification, ...prev.slice(0, 9)]);
      setHasNewNotifications(true);
    };

    onReportCreated(handleNewReport);
    onReportStatusChanged(handleStatusChange);

    return () => {
      // Cleanup listeners if needed
    };
  }, []);

  const handleReportSelect = (report) => {
    setSelectedReport(report._id);
    setCurrentView('detail');
    setSidebarOpen(false);
  };

  const handleBack = () => {
    setSelectedReport(null);
    setCurrentView('reports');
  };

  const handleReportUpdate = (updatedReport) => {
    // Handle report update if needed
    toast({
      title: "Report Updated",
      description: "Report has been updated successfully."
    });
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <AdminDashboard />;
      
      case 'map':
        return <ReportMap onReportSelect={handleReportSelect} />;
      
      case 'reports':
        return <ReportList onReportSelect={handleReportSelect} />;
      
      case 'detail':
        return (
          <AdminReportDetail 
            reportId={selectedReport} 
            onBack={handleBack}
            onUpdate={handleReportUpdate}
          />
        );
      
      case 'settings':
        return (
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">Settings</h2>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2">User Management</h3>
                  <p className="text-sm text-muted-foreground">
                    Manage admin users and permissions (feature coming soon)
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2">Department Configuration</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure departments and auto-assignment rules
                  </p>
                </div>
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2">Notification Settings</h3>
                  <p className="text-sm text-muted-foreground">
                    Configure email and SMS notifications for reports
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-background border-r transform transition-transform duration-200 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between p-4 border-b">
          <h1 className="text-lg font-semibold">CivicReport Admin</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="p-4 space-y-2">
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                onClick={() => {
                  setCurrentView(item.id);
                  setSidebarOpen(false);
                }}
                className="w-full justify-start"
              >
                <Icon className="h-4 w-4 mr-2" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        {/* Notifications Panel */}
        {notifications.length > 0 && (
          <div className="p-4 border-t">
            <h3 className="font-medium mb-2 flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Recent Activity
              {hasNewNotifications && (
                <Badge variant="destructive" className="text-xs">New</Badge>
              )}
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {notifications.slice(0, 5).map((notification) => (
                <div
                  key={notification.id}
                  className="p-2 text-xs border rounded hover:bg-accent cursor-pointer"
                  onClick={() => {
                    setSelectedReport(notification.reportId);
                    setCurrentView('detail');
                    setHasNewNotifications(false);
                    setSidebarOpen(false);
                  }}
                >
                  <h4 className="font-medium">{notification.title}</h4>
                  <p className="text-muted-foreground line-clamp-2">{notification.message}</p>
                  <p className="text-muted-foreground mt-1">
                    {notification.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </Button>
          
          <div className="flex-1">
            <h1 className="text-lg font-semibold capitalize">
              {currentView === 'detail' ? 'Report Details' : currentView}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setHasNewNotifications(false)}
              className="relative"
            >
              <Bell className="h-4 w-4" />
              {hasNewNotifications && (
                <Badge variant="destructive" className="absolute -top-1 -right-1 h-2 w-2 p-0" />
              )}
            </Button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="desktop-container">
            {renderCurrentView()}
          </div>
        </main>
      </div>
    </div>
  );
} 