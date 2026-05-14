import { createContext, useContext, useState, useCallback } from 'react';
 
const ReportingContext = createContext();
 
export function ReportingProvider({ children }) {
  const [reportingPeriod, setReportingPeriod] = useState('monthly');
 
  const updateReportingPeriod = useCallback((period) => {
    setReportingPeriod(period);
  }, []);
 
  const value = {
    reportingPeriod,
    updateReportingPeriod,
  };
 
  return (
    <ReportingContext.Provider value={value}>
      {children}
    </ReportingContext.Provider>
  );
}
 
export function useReportingContext() {
  const context = useContext(ReportingContext);
  if (!context) {
    throw new Error('useReportingContext must be used within ReportingProvider');
  }
  return context;
}
 
 