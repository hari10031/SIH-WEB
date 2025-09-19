import React, { useState, useEffect } from 'react';
import { Plus, List, Bell, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ReportForm } from './ReportForm';
import { ReportList } from './ReportList';
import { ReportDetail } from './ReportDetail';
import { useSocket } from '@/hooks/useSocket';
import { useToast } from '@/hooks/use-toast';

const NAVIGATION_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'submit', label: 'Submit', icon: Plus },
  { id: 'reports', label: 'My Reports', icon: List },
];

export function CitizenApp() {
  const [currentView, setCurrentView] = useState('home');
  const [selectedReport, setSelectedReport] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [hasNewNotifications, setHasNewNotifications] = useState(false);
  
  const { joinCitizen, onReportStatusChanged, onReportCreated } = useSocket();
  const { toast } = useToast();

  useEffect(() => {
    // Join citizen room for real-time updates
    joinCitizen();

    // Listen for status changes on any report
    const handleStatusChange = (data) => {
      const newNotification = {
        id: Date.now(),
        title: 'Report Status Updated',
        message: `Your report "${data.report.title}" status changed to ${data.newStatus}`,
        timestamp: new Date(),
        reportId: data.reportId
      };
      
      setNotifications(prev => [newNotification, ...prev.slice(0, 9)]); // Keep last 10
      setHasNewNotifications(true);
      
      toast({
        title: "Report Updated",
        description: newNotification.message
      });
    };

    // Listen for new reports (for general awareness)
    const handleNewReport = (report) => {
      toast({
        title: "New Report Submitted",
        description: `Report "${report.title}" has been submitted successfully.`
      });
    };

    onReportStatusChanged(handleStatusChange);
    onReportCreated(handleNewReport);

    return () => {
      // Cleanup listeners if needed
    };
  }, []);

  const handleReportSubmitted = (report) => {
    toast({
      title: "Report Submitted!",
      description: "Your report has been submitted successfully."
    });
    setCurrentView('reports');
  };

  const handleReportSelect = (report) => {
    setSelectedReport(report._id);
    setCurrentView('detail');
  };

  const handleBack = () => {
    setSelectedReport(null);
    setCurrentView('reports');
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'submit':
        return <ReportForm onSubmitSuccess={handleReportSubmitted} />;
      
      case 'reports':
        return <ReportList onReportSelect={handleReportSelect} />;
      
      case 'detail':
        return <ReportDetail reportId={selectedReport} onBack={handleBack} />;
      
      case 'home':
      default:
        return (
          <div className="space-y-6">
            {/* Welcome Card */}
            <Card>
              <CardContent className="p-6">
                <h1 className="text-2xl font-bold mb-2">Welcome to CivicReport</h1>
                <p className="text-muted-foreground mb-4">
                  Report civic issues in your community and track their progress in real-time.
                </p>
                <div className="flex gap-2">
                  <Button onClick={() => setCurrentView('submit')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Submit New Report
                  </Button>
                  <Button variant="outline" onClick={() => setCurrentView('reports')}>
                    <List className="h-4 w-4 mr-2" />
                    View My Reports
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardContent className="p-6">
                <h2 className="font-semibold mb-3">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Plus className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="font-medium mb-1">1. Report</h3>
                    <p className="text-sm text-muted-foreground">
                      Submit an issue with photo and location
                    </p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <Bell className="h-6 w-6 text-yellow-600" />
                    </div>
                    <h3 className="font-medium mb-1">2. Track</h3>
                    <p className="text-sm text-muted-foreground">
                      Get real-time updates on your report
                    </p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <List className="h-6 w-6 text-green-600" />
                    </div>
                    <h3 className="font-medium mb-1">3. Resolved</h3>
                    <p className="text-sm text-muted-foreground">
                      See your issue get resolved by the city
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Notifications */}
            {notifications.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="font-semibold mb-3 flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Recent Updates
                    {hasNewNotifications && (
                      <Badge variant="destructive" className="text-xs">New</Badge>
                    )}
                  </h2>
                  <div className="space-y-3">
                    {notifications.slice(0, 3).map((notification) => (
                      <div
                        key={notification.id}
                        className="p-3 border rounded-lg hover:bg-accent cursor-pointer"
                        onClick={() => {
                          setSelectedReport(notification.reportId);
                          setCurrentView('detail');
                          setHasNewNotifications(false);
                        }}
                      >
                        <h4 className="font-medium text-sm">{notification.title}</h4>
                        <p className="text-xs text-muted-foreground">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  {notifications.length > 3 && (
                    <Button variant="outline" size="sm" className="w-full mt-3">
                      View All Notifications
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mobile-container px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-semibold">CivicReport</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentView('home')}
              className={currentView === 'home' ? 'bg-accent' : ''}
            >
              <Home className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mobile-container px-4 py-6">
        {renderCurrentView()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t">
        <div className="mobile-container px-4">
          <div className="flex items-center justify-around py-3">
            {NAVIGATION_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setCurrentView(item.id)}
                  className="flex flex-col items-center gap-1 h-auto py-2"
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{item.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom padding to account for fixed navigation */}
      <div className="h-20"></div>
    </div>
  );
} 