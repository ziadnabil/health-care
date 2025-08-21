import React, { useState } from 'react';
import { Play, CheckCircle } from 'lucide-react';
import { 
  useVisits, 
  useStartVisit, 
  useCompleteVisit,
  useAddTreatment 
} from '@/hooks/useApi';
import { VisitStatus } from '@/types';
import VisitCard from '@/components/visits/VisitCard';
import Modal from '@/components/ui/Modal';
import TreatmentForm from '@/components/treatments/TreatmentForm';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const DoctorVisitsPage: React.FC = () => {
  const [selectedVisit, setSelectedVisit] = useState<string | null>(null);
  const [isTreatmentModalOpen, setIsTreatmentModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: visitsData, isLoading } = useVisits({ 
    doctor: true, 
    page 
  });
  
  const startVisitMutation = useStartVisit();
  const completeVisitMutation = useCompleteVisit();
  const addTreatmentMutation = useAddTreatment();

  const handleStartVisit = async (visitId: string) => {
    await startVisitMutation.mutateAsync(visitId);
  };

  const handleCompleteVisit = async (visitId: string) => {
    if (window.confirm('Are you sure you want to complete this visit?')) {
      await completeVisitMutation.mutateAsync(visitId);
    }
  };

  const handleAddTreatment = (visitId: string) => {
    setSelectedVisit(visitId);
    setIsTreatmentModalOpen(true);
  };

  const handleTreatmentSubmit = async (data: any) => {
    if (!selectedVisit) return;
    
    try {
      await addTreatmentMutation.mutateAsync({
        visitId: selectedVisit,
        data
      });
      setIsTreatmentModalOpen(false);
      setSelectedVisit(null);
    } catch (error) {
      // Error handled by mutation
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const visits = visitsData?.data || [];
  const pagination = visitsData?.pagination;

  const scheduledVisits = visits.filter(v => v.status === VisitStatus.SCHEDULED);
  const inProgressVisits = visits.filter(v => v.status === VisitStatus.IN_PROGRESS);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Visit Queue</h1>
        <p className="text-gray-600">Manage your scheduled and in-progress visits</p>
      </div>

      {/* In Progress Visits */}
      {inProgressVisits.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <Play className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">In Progress</h2>
            <span className="badge-in-progress">{inProgressVisits.length}</span>
          </div>
          
          <div className="space-y-4">
            {inProgressVisits.map((visit) => (
              <VisitCard
                key={visit.id}
                visit={visit}
                onComplete={handleCompleteVisit}
                onViewDetails={() => handleAddTreatment(visit.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Scheduled Visits */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 mb-4">
          <CheckCircle className="h-5 w-5 text-warning-600" />
          <h2 className="text-lg font-semibold text-gray-900">Scheduled</h2>
          <span className="badge-scheduled">{scheduledVisits.length}</span>
        </div>

        {scheduledVisits.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-2">📅</div>
            <p className="text-gray-600">No scheduled visits</p>
          </div>
        ) : (
          <div className="space-y-4">
            {scheduledVisits.map((visit) => (
              <VisitCard
                key={visit.id}
                visit={visit}
                onStart={handleStartVisit}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center space-x-2 mt-6">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => setPage(pageNum)}
              className={`px-3 py-2 text-sm rounded-md ${
                page === pageNum
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {pageNum}
            </button>
          ))}
        </div>
      )}

      {/* Add Treatment Modal */}
      <Modal
        isOpen={isTreatmentModalOpen}
        onClose={() => {
          setIsTreatmentModalOpen(false);
          setSelectedVisit(null);
        }}
        title="Add Treatment"
      >
        <TreatmentForm
          onSubmit={handleTreatmentSubmit}
          onCancel={() => {
            setIsTreatmentModalOpen(false);
            setSelectedVisit(null);
          }}
          isLoading={addTreatmentMutation.isLoading}
          submitLabel="Add Treatment"
        />
      </Modal>
    </div>
  );
};

export default DoctorVisitsPage;