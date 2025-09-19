import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CitizenApp } from '@/components/citizen/CitizenApp';
import { AdminApp } from '@/components/admin/AdminApp';
import { ToastProvider, ToastViewport } from '@/components/ui/toast';
import { Toaster } from '@/components/ui/toaster';
import { Users, ShieldCheck, Home } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/citizen" element={<CitizenApp />} />
        <Route path="/admin" element={<AdminApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

function HomePage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Home className="h-8 w-8 text-blue-600" />
            CivicReport
          </CardTitle>
          <p className="text-muted-foreground">
            Choose your access level to continue
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={() => window.location.href = '/citizen'} 
            className="w-full h-16 text-left"
            variant="outline"
          >
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <h3 className="font-medium">Citizen Portal</h3>
                <p className="text-sm text-muted-foreground">
                  Report issues and track progress
                </p>
              </div>
            </div>
          </Button>

          <Button 
            onClick={() => window.location.href = '/admin'} 
            className="w-full h-16 text-left"
            variant="outline"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-medium">Admin Portal</h3>
                <p className="text-sm text-muted-foreground">
                  Manage reports and analytics
                </p>
              </div>
            </div>
          </Button>

          <div className="text-center text-sm text-muted-foreground mt-6">
            <p>🌟 Features:</p>
            <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
              <div>📱 Mobile-first design</div>
              <div>📍 GPS location</div>
              <div>📸 Photo uploads</div>
              <div>🔄 Real-time updates</div>
              <div>🗺️ Interactive maps</div>
              <div>📊 Analytics dashboard</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <AppRouter />
      <Toaster />
      <ToastViewport />
    </ToastProvider>
  );
}

export default App; 