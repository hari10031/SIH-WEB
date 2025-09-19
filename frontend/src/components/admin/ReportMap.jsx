import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Filter, RefreshCw } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDate, getStatusColor } from '@/lib/utils';
import apiService from '@/services/api';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons for different statuses
const createCustomIcon = (status, priority) => {
  const colors = {
    'Submitted': '#3b82f6',
    'Acknowledged': '#f59e0b',
    'In-progress': '#f97316',
    'Resolved': '#10b981'
  };

  const priorityColors = {
    'Critical': '#dc2626',
    'High': '#ea580c',
    'Medium': '#3b82f6',
    'Low': '#6b7280'
  };

  const color = priority === 'Critical' || priority === 'High' ? priorityColors[priority] : colors[status];

  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    className: 'custom-marker',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
};

function MapUpdater({ center, zoom }) {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);

  return null;
}

export function ReportMap({ onReportSelect }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: ''
  });
  const [mapCenter, setMapCenter] = useState([40.7128, -74.0060]); // Default to NYC
  const [mapZoom, setMapZoom] = useState(10);
  const mapRef = useRef(null);

  useEffect(() => {
    fetchReports();
  }, [filters]);

  useEffect(() => {
    // Try to get user's location for initial map center
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
          setMapZoom(12);
        },
        (error) => {
          console.log('Geolocation error:', error);
        }
      );
    }
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        limit: 1000, // Get more reports for map view
        sortBy: 'createdAt',
        sortOrder: 'desc'
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const data = await apiService.getReports(params);
      setReports(data.reports);

      // If we have reports and no user location, center on first report
      if (data.reports.length > 0 && mapCenter[0] === 40.7128) {
        const firstReport = data.reports[0];
        setMapCenter([firstReport.location.lat, firstReport.location.lng]);
        setMapZoom(12);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ status: '', category: '', priority: '' });
  };

  const handleMarkerClick = (report) => {
    if (onReportSelect) {
      onReportSelect(report);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Map Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All statuses</SelectItem>
                <SelectItem value="Submitted">Submitted</SelectItem>
                <SelectItem value="Acknowledged">Acknowledged</SelectItem>
                <SelectItem value="In-progress">In-progress</SelectItem>
                <SelectItem value="Resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All categories</SelectItem>
                <SelectItem value="Road Maintenance">Road Maintenance</SelectItem>
                <SelectItem value="Sanitation">Sanitation</SelectItem>
                <SelectItem value="Water Supply">Water Supply</SelectItem>
                <SelectItem value="Electrical">Electrical</SelectItem>
                <SelectItem value="Public Safety">Public Safety</SelectItem>
                <SelectItem value="Parks & Recreation">Parks & Recreation</SelectItem>
                <SelectItem value="Noise Complaint">Noise Complaint</SelectItem>
                <SelectItem value="Building Issues">Building Issues</SelectItem>
                <SelectItem value="Traffic">Traffic</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.priority} onValueChange={(value) => handleFilterChange('priority', value)}>
              <SelectTrigger>
                <SelectValue placeholder="All priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All priorities</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset
              </Button>
              <Button variant="outline" size="sm" onClick={fetchReports} disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Submitted</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Acknowledged</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>In-progress</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Resolved</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-600"></div>
              <span>High Priority</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Map */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Reports Map
            </div>
            <Badge variant="outline">
              {reports.length} report{reports.length !== 1 ? 's' : ''}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div style={{ height: '500px', width: '100%' }}>
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%' }}
              ref={mapRef}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <MapUpdater center={mapCenter} zoom={mapZoom} />

              {reports.map((report) => (
                <Marker
                  key={report._id}
                  position={[report.location.lat, report.location.lng]}
                  icon={createCustomIcon(report.status, report.priority)}
                  eventHandlers={{
                    click: () => handleMarkerClick(report)
                  }}
                >
                  <Popup>
                    <div className="min-w-[200px] p-2">
                      <h3 className="font-semibold text-sm mb-2">{report.title}</h3>
                      <p className="text-xs text-gray-600 mb-2 line-clamp-2">{report.description}</p>
                      
                      <div className="space-y-1 mb-2">
                        <div className="flex items-center gap-2">
                          <Badge className={`status-badge ${getStatusColor(report.status)} text-xs`}>
                            {report.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {report.priority}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-600">{report.category}</p>
                        {report.department && (
                          <p className="text-xs text-gray-600">Dept: {report.department}</p>
                        )}
                      </div>

                      <div className="text-xs text-gray-500 mb-2">
                        <p>Submitted: {formatDate(report.createdAt)}</p>
                        {report.location.address && (
                          <p className="truncate">{report.location.address}</p>
                        )}
                      </div>

                      <Button 
                        size="sm" 
                        className="w-full text-xs py-1 h-6"
                        onClick={() => handleMarkerClick(report)}
                      >
                        View Details
                      </Button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {loading && (
        <div className="text-center py-4">
          <RefreshCw className="h-6 w-6 animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground mt-2">Loading reports...</p>
        </div>
      )}
    </div>
  );
} 