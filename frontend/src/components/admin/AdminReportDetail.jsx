import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Clock, User, Phone, Mail, Camera, Edit3, Save, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate, getStatusColor, getPriorityColor } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import apiService from '@/services/api';

const STATUSES = ['Submitted', 'Acknowledged', 'In-progress', 'Resolved'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const DEPARTMENTS = [
  'Public Works',
  'Sanitation Department',
  'Water Department',
  'Utilities Department',
  'Police Department',
  'Parks Department',
  'Code Enforcement',
  'Building Department',
  'Traffic Department',
  'General Services'
];

export function AdminReportDetail({ reportId, onBack, onUpdate }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    status: '',
    priority: '',
    department: '',
    assignedTo: '',
    note: '',
    noteAuthor: 'Admin'
  });
  const [updating, setUpdating] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    fetchReport();
  }, [reportId]);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const data = await apiService.getReport(reportId);
      setReport(data);
      setEditData({
        status: data.status,
        priority: data.priority,
        department: data.department || '',
        assignedTo: data.assignedTo || '',
        note: '',
        noteAuthor: 'Admin'
      });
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

  const handleEditChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setUpdating(true);
      
      // Prepare update data
      const updateData = {
        status: editData.status,
        priority: editData.priority,
        department: editData.department,
        assignedTo: editData.assignedTo
      };

      // Add note if provided
      if (editData.note.trim()) {
        updateData.note = editData.note.trim();
        updateData.noteAuthor = editData.noteAuthor;
      }

      const updatedReport = await apiService.updateReport(reportId, updateData);
      setReport(updatedReport);
      setIsEditing(false);
      setEditData(prev => ({ ...prev, note: '' })); // Clear note after saving

      toast({
        title: "Report updated successfully",
        description: "Changes have been saved and notifications sent."
      });

      if (onUpdate) {
        onUpdate(updatedReport);
      }
    } catch (error) {
      toast({
        title: "Failed to update report",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (report) {
      setEditData({
        status: report.status,
        priority: report.priority,
        department: report.department || '',
        assignedTo: report.assignedTo || '',
        note: '',
        noteAuthor: 'Admin'
      });
    }
  };

  const getStatusSteps = () => {
    const currentIndex = STATUSES.indexOf(report?.status);
    
    return STATUSES.map((status, index) => ({
      status,
      completed: index <= currentIndex,
      active: index === currentIndex
    }));
  };

  if (loading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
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
      <Card className="w-full max-w-4xl mx-auto">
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
    <div className="w-full max-w-4xl mx-auto space-y-6">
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
                Report ID: {report._id} • Submitted: {formatDate(report.createdAt)}
              </p>
            </div>
            <div className="flex gap-2">
              {!isEditing ? (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={updating}>
                    <Save className="h-4 w-4 mr-2" />
                    {updating ? 'Saving...' : 'Save'}
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Status Management */}
          <Card>
            <CardHeader>
              <CardTitle>Status Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isEditing ? (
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
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={editData.status} onValueChange={(value) => handleEditChange('status', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map(status => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={editData.priority} onValueChange={(value) => handleEditChange('priority', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITIES.map(priority => (
                          <SelectItem key={priority} value={priority}>
                            {priority}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select value={editData.department} onValueChange={(value) => handleEditChange('department', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map(dept => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="assignedTo">Assigned To</Label>
                    <Input
                      id="assignedTo"
                      value={editData.assignedTo}
                      onChange={(e) => handleEditChange('assignedTo', e.target.value)}
                      placeholder="Staff member name"
                    />
                  </div>
                </div>
              )}

              <div className="text-sm text-muted-foreground">
                Last updated: {formatDate(report.updatedAt)}
              </div>
            </CardContent>
          </Card>

          {/* Add Note */}
          {isEditing && (
            <Card>
              <CardHeader>
                <CardTitle>Add Note</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="noteAuthor">Author</Label>
                  <Input
                    id="noteAuthor"
                    value={editData.noteAuthor}
                    onChange={(e) => handleEditChange('noteAuthor', e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <Label htmlFor="note">Note</Label>
                  <Textarea
                    id="note"
                    value={editData.note}
                    onChange={(e) => handleEditChange('note', e.target.value)}
                    placeholder="Add an internal note about this report..."
                    className="min-h-[80px]"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Report Details */}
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-1">Department</h4>
                  <Badge variant="outline">{report.department || 'Unassigned'}</Badge>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Assigned To</h4>
                  <p className="text-sm text-muted-foreground">{report.assignedTo || 'Unassigned'}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </h4>
                <p className="text-sm text-muted-foreground">
                  {report.location.address || `${report.location.lat.toFixed(6)}, ${report.location.lng.toFixed(6)}`}
                </p>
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
                  Reporter Contact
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
        </div>
      </div>

      {/* Notes History */}
      {report.notes && report.notes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Notes & Updates</CardTitle>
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