import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Clock, User, Phone, Mail, Camera } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDate, getStatusColor, getPriorityColor } from '@/lib/utils';
import { useSocket } from '@/hooks/useSocket';
import { useToast } from '@/hooks/use-toast';
import apiService from '@/services/api';

export function ReportDetail({ reportId, onBack }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const { trackReport, stopTrackingReport, onReportStatusChanged, off } = useSocket();
  const { toast } = useToast();

  useEffect(() => {
    fetchReport();
    
    // Start tracking this report for real-time updates
    if (reportId) {
      trackReport(reportId);
    }

    // Listen for status changes
    const handleStatusChange = (data) => {
      if (data.reportId === reportId) {
        setReport(prev => prev ? { ...prev, ...data.report } : null);
        toast({
          title: "Status Updated",
          description: `Report status changed to ${data.newStatus}`
        });
      }
    };

    onReportStatusChanged(handleStatusChange);

    return () => {
      if (reportId) {
        stopTrackingReport(reportId);
      }
      off('reportStatusChanged', handleStatusChange);
    };
  }, [reportId]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const data = await apiService.getReport(reportId);
      setReport(data);
    } catch (error) {
      toast({
        title: "Failed to load report",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusSteps = () => {
    const statuses = ['Submitted', 'Acknowledged', 'In-progress', 'Resolved'];
    const currentIndex = statuses.indexOf(report?.status);
    
    return statuses.map((status, index) => ({
      status,
      completed: index <= currentIndex,
      active: index === currentIndex
    }));
  };

  if (loading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!report) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Report not found</p>
          <Button onClick={onBack} className="mt-4">
            Go Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                {report.title}
                <Badge className={`status-badge ${getStatusColor(report.status)}`}>
                  {report.status}
                </Badge>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Report ID: {report._id.slice(-8)}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Status Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Status Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            {getStatusSteps().map((step, index) => (
              <div key={step.status} className="flex flex-col items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium mb-2 ${
                    step.completed
                      ? step.active
                        ? 'bg-blue-500 text-white'
                        : 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {index + 1}
                </div>
                <span className={`text-xs text-center ${step.completed ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {step.status}
                </span>
                {index < 3 && (
                  <div className={`h-1 w-full mt-2 ${step.completed ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="text-sm text-muted-foreground">
            Last updated: {formatDate(report.updatedAt)}
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card>
        <CardHeader>
          <CardTitle>Report Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Description</h4>
            <p className="text-sm text-muted-foreground">{report.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-1">Category</h4>
              <Badge variant="outline">{report.category}</Badge>
            </div>
            <div>
              <h4 className="font-medium mb-1">Priority</h4>
              <Badge className={`status-badge ${getPriorityColor(report.priority)}`}>
                {report.priority}
              </Badge>
            </div>
          </div>

          {report.department && (
            <div>
              <h4 className="font-medium mb-1">Assigned Department</h4>
              <Badge variant="outline">{report.department}</Badge>
            </div>
          )}

          {report.assignedTo && (
            <div>
              <h4 className="font-medium mb-1">Assigned To</h4>
              <p className="text-sm text-muted-foreground">{report.assignedTo}</p>
            </div>
          )}

          <div>
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </h4>
            <p className="text-sm text-muted-foreground">
              {report.location.address || `${report.location.lat.toFixed(6)}, ${report.location.lng.toFixed(6)}`}
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Timeline
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Submitted: {formatDate(report.createdAt)}</p>
              {report.updatedAt !== report.createdAt && (
                <p>Last updated: {formatDate(report.updatedAt)}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Photo */}
      {report.photoUrl && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Photo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={apiService.getImageUrl(report.photoUrl)}
              alt="Report photo"
              className="w-full h-64 object-cover rounded-lg"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </CardContent>
        </Card>
      )}

      {/* Contact Information */}
      {(report.reporterEmail || report.reporterPhone) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {report.reporterEmail && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{report.reporterEmail}</span>
              </div>
            )}
            {report.reporterPhone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{report.reporterPhone}</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {report.notes && report.notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Updates & Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report.notes.map((note, index) => (
                <div key={index} className="border-l-2 border-blue-500 pl-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{note.author}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(note.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{note.text}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 