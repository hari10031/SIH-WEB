const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Report endpoints
  async getReports(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const endpoint = `/reports${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return this.request(endpoint);
  }

  async getReport(id) {
    return this.request(`/reports/${id}`);
  }

  async createReport(formData) {
    return this.request('/reports', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    });
  }

  async updateReport(id, data) {
    return this.request(`/reports/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteReport(id) {
    return this.request(`/reports/${id}`, {
      method: 'DELETE',
    });
  }

  async getAnalytics() {
    return this.request('/reports/analytics/summary');
  }

  // Health check endpoint
  async healthCheck() {
    return this.request('/../health');
  }

  // Utility methods
  getImageUrl(photoUrl) {
    if (!photoUrl) return null;
    if (photoUrl.startsWith('http')) return photoUrl;
    return `${API_BASE_URL.replace('/api', '')}${photoUrl}`;
  }

  // Get API base URL for debugging
  getBaseUrl() {
    return API_BASE_URL;
  }
}

export const apiService = new ApiService();
export default apiService; 