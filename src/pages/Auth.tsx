import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Auth: React.FC = () => {
  const navigate = useNavigate();

  // Redirect /auth to /signin
  useEffect(() => {
    navigate('/signin', { replace: true });
  }, [navigate]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen bg-gradient-to-br from-design-cream via-white to-design-purple/10 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-design-purple mx-auto mb-4"></div>
        <p className="text-design-navy">Redirecting to sign in...</p>
      </div>
    </div>
  );
};

export default Auth;
