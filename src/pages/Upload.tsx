import UploadStep from '@/components/UploadStep';
import DashboardLayout from '@/components/DashboardLayout';
import { useNavigate } from 'react-router-dom';

const Upload = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/dashboard');
  };

  return (
    <DashboardLayout>
      <UploadStep onBack={handleBack} />
    </DashboardLayout>
  );
};

export default Upload; 