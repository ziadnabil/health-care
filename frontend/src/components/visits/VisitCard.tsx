import React from 'react';
import { Calendar, Clock, User, DollarSign } from 'lucide-react';
import { Visit, UserRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate, formatCurrency, getVisitStatusColor, getVisitStatusText } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface VisitCardProps {
  visit: Visit;
  onStart?: (visitId: string) => void;
  onComplete?: (visitId: string) => void;
  onCancel?: (visitId: string) => void;
  onViewDetails?: (visitId: string) => void;
}

const VisitCard: React.FC<VisitCardProps> = ({
  visit,
  onStart,
  onComplete,
  onCancel,
  onViewDetails,
}) => {
  const { hasRole } = useAuth();

  const canStart = hasRole(UserRole.DOCTOR) && visit.status === 'SCHEDULED';
  const canComplete = hasRole(UserRole.DOCTOR) && visit.status === 'IN_PROGRESS' && visit.treatments.length > 0;
  const canCancel = (hasRole(UserRole.PATIENT) && visit.status === 'SCHEDULED') || 
                    hasRole(UserRole.FINANCE);

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Visit #{visit.id.slice(-8)}
            </h3>
            <Badge variant={getVisitStatusColor(visit.status) as any}>
              {getVisitStatusText(visit.status)}
            </Badge>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Scheduled: {formatDate(visit.scheduledAt)}</span>
            </div>
            
            {visit.startedAt && (
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>Started: {formatDate(visit.startedAt)}</span>
              </div>
            )}
            
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>
                Patient: {visit.patient.fullName} | Doctor: {visit.doctor.fullName}
              </span>
            </div>
            
            {visit.totalAmount > 0 && (
              <div className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4" />
                <span>Total: {formatCurrency(visit.totalAmount)}</span>
              </div>
            )}
          </div>

          {visit.treatments.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-medium text-gray-700">
                Treatments ({visit.treatments.length}):
              </p>
              <div className="mt-1 space-y-1">
                {visit.treatments.slice(0, 2).map((treatment) => (
                  <div key={treatment.id} className="text-xs text-gray-600">
                    {treatment.name} - {treatment.quantity}x {formatCurrency(treatment.unitPrice)}
                  </div>
                ))}
                {visit.treatments.length > 2 && (
                  <div className="text-xs text-gray-500">
                    +{visit.treatments.length - 2} more...
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex space-x-2">
        {canStart && onStart && (
          <button
            onClick={() => onStart(visit.id)}
            className="btn-primary text-sm"
          >
            Start Visit
          </button>
        )}
        
        {canComplete && onComplete && (
          <button
            onClick={() => onComplete(visit.id)}
            className="btn-success text-sm"
          >
            Complete Visit
          </button>
        )}
        
        {onViewDetails && (
          <button
            onClick={() => onViewDetails(visit.id)}
            className="btn-secondary text-sm"
          >
            View Details
          </button>
        )}
        
        {canCancel && onCancel && (
          <button
            onClick={() => onCancel(visit.id)}
            className="btn-danger text-sm"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default VisitCard;