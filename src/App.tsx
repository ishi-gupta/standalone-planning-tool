import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { FinalProjectProvider } from './contexts/FinalProjectContext';
import FinalProjectPortal from './FinalProjectPortal';
import { useAuth } from './hooks/useAuth';

const queryClient = new QueryClient();

function App() {
  const { isAuthenticated, isLoading, error } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
        <p>Authentication Error: {error}</p>
        <p>Please check your Firebase configuration.</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p>Authenticating...</p>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <FinalProjectProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/cip5/finalProjectProposal" replace />} />
            <Route path="/:courseId/finalProjectProposal" element={<FinalProjectPortal />} />
            <Route path="/:courseId/finalProjectProposal/:proposalId" element={<FinalProjectPortal />} />
          </Routes>
        </FinalProjectProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
