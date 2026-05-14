const API_BASE_URL = import.meta.env.VITE_APP_API_BASE || '/loanAssistLite';
 
// Utility function to make API calls
async function apiCall(endpoint, options = {}) {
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
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}
 
// Report Service
export const reportService = {
  // Fetch all reports or filtered by parameters
  async getReports(period = 'monthly') {
    try {
      const isTimeframeFilter = ['monthly', 'quarterly', 'yearly'].includes(period?.toLowerCase());
      const query = isTimeframeFilter ? '' : new URLSearchParams({ period }).toString();
      return await apiCall(`/report/api/report${query ? `?${query}` : ''}`);
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw error;
    }
  },
 
  // Get loan details by scope
  async getLoanDetailsByScope(scope = 'PORTFOLIO', parameters = '') {
    try {
      let endpoint = `/report/loan-details/${scope}`;
      if (parameters) {
        endpoint += `?parameters=${encodeURIComponent(parameters)}`;
      }
      return await apiCall(endpoint);
    } catch (error) {
      console.error('Error fetching loan details:', error);
      throw error;
    }
  },
 
  // Get report by ID
  async getReportById(id) {
    try {
      return await apiCall(`/report/${id}`);
    } catch (error) {
      console.error('Error fetching report by ID:', error);
      throw error;
    }
  },
 
  // Get reports by scope
  async getReportsByScope(scope) {
    try {
      return await apiCall(`/report/scope/${scope}`);
    } catch (error) {
      console.error('Error fetching reports by scope:', error);
      throw error;
    }
  },
};
 
// KPI Service
export const kpiService = {
  // Fetch all KPIs, optionally filtered by reporting period
  async getAllKpis(reportingPeriod) {
    try {
      const isTimeframeFilter = ['monthly', 'quarterly', 'yearly'].includes(reportingPeriod?.toLowerCase());
      const query = isTimeframeFilter ? '' : reportingPeriod ? `?reportingPeriod=${encodeURIComponent(reportingPeriod)}` : '';
      return await apiCall(`/kpi/all${query}`);
    } catch (error) {
      console.error('Error fetching KPIs:', error);
      throw error;
    }
  },
 
  // Get KPI by ID
  async getKpiById(id) {
    try {
      return await apiCall(`/kpi/${id}`);
    } catch (error) {
      console.error('Error fetching KPI by ID:', error);
      throw error;
    }
  },
 
  // Create new KPI
  async createKpi(kpiData) {
    try {
      return await apiCall('/kpi/add', {
        method: 'POST',
        body: JSON.stringify(kpiData),
      });
    } catch (error) {
      console.error('Error creating KPI:', error);
      throw error;
    }
  },
 
  // Update KPI
  async updateKpi(id, kpiData) {
    try {
      return await apiCall(`/kpi/update/${id}`, {
        method: 'PUT',
        body: JSON.stringify(kpiData),
      });
    } catch (error) {
      console.error('Error updating KPI:', error);
      throw error;
    }
  },
 
  // Delete KPI
  async deleteKpi(id) {
    try {
      return await apiCall(`/kpi/delete/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting KPI:', error);
      throw error;
    }
  },
};
 
export default {
  reportService,
  kpiService,
};
 
 