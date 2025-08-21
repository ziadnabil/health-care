import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useVisits, useCreateVisit, useCancelVisit } from '@/hooks/useApi';
import VisitCard from '@/components/visits/VisitCard';
import Modal from '@/components/ui/Modal';
import CreateVisitForm from '@/components/visits/CreateVisitForm';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const PatientVisitsPage: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: visitsData, isLoading, error } = useVisits({ mine: true, page });
  const createVisitMutation = useCreateVisit();
  const cancelVisitMutation = useCancelVisit();

  const handleCreateVisit = async (data: any) => {
    console.log('Attempting to create visit with data:', data);
    try {
      const result = await createVisitMutation.mutateAsync(data);
      console.log('Visit created successfully:', result);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('Error creating visit:', error);
    }
  };

  const handleCancelVisit = async (visitId: string) => {
    if (window.confirm('Are you sure you want to cancel this visit?')) {
      await cancelVisitMutation.mutateAsync(visitId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        <p>Error loading visits. Please try again.</p>
      </div>
    );
  }

  const visits = visitsData?.data || [];
  const pagination = visitsData?.pagination;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Visits</h1>
          <p className="text-gray-600">View and manage your medical appointments</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Schedule Visit
        </button>
      </div>

      {visits.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🗓️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No visits scheduled</h3>
          <p className="text-gray-600 mb-4">Get started by scheduling your first visit with a doctor.</p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Schedule Your First Visit
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => (
            <VisitCard
              key={visit.id}
              visit={visit}
              onCancel={handleCancelVisit}
            />
          ))}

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
        </div>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Schedule New Visit"
      >
        <CreateVisitForm
          onSubmit={handleCreateVisit}
          onCancel={() => setIsCreateModalOpen(false)}
          isLoading={createVisitMutation.isLoading}
        />
      </Modal>
    </div>
  );
};

export default PatientVisitsPage;