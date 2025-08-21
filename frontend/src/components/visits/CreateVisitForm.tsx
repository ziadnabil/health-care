import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDoctors } from '@/hooks/useApi';
import { getTomorrowDate, generateTimeSlots, combineDateTime } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface CreateVisitFormProps {
  onSubmit: (data: { doctorId: string; scheduledAt: string }) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CreateVisitForm: React.FC<CreateVisitFormProps> = ({
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { data: doctors, isLoading: doctorsLoading } = useDoctors();
  
  const formSchema = z.object({
    doctorId: z.string().min(1, 'Doctor is required'),
    date: z.string().min(1, 'Date is required'),
    time: z.string().min(1, 'Time is required'),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<{ doctorId: string; date: string; time: string }>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: getTomorrowDate(),
    },
    mode: 'onChange',
  });

  const watchedValues = watch();
  console.log('Form values:', watchedValues);
  console.log('Form errors:', errors);
  console.log('Form is valid:', isValid);

  const timeSlots = generateTimeSlots();

  const handleFormSubmit = async (data: { doctorId: string; date: string; time: string }) => {
    console.log('Form submitted with data:', data);
    const scheduledAt = combineDateTime(data.date, data.time);
    console.log('Scheduling visit for:', { doctorId: data.doctorId, scheduledAt });
    
    try {
      await onSubmit({
        doctorId: data.doctorId,
        scheduledAt,
      });
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  if (doctorsLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <LoadingSpinner />
      </div>
    );
  }

  const handleInvalidSubmit = (errors: any) => {
    console.log('Form submission failed with errors:', errors);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit, handleInvalidSubmit)} className="space-y-4">
      <div>
        <label htmlFor="doctorId" className="label">
          Select Doctor
        </label>
        <select
          {...register('doctorId')}
          className="input"
        >
          <option value="">Choose a doctor</option>
          {doctors?.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.fullName}
            </option>
          ))}
        </select>
        {errors.doctorId && (
          <p className="mt-1 text-sm text-red-600">{errors.doctorId.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="date" className="label">
            Date
          </label>
          <input
            {...register('date')}
            type="date"
            min={getTomorrowDate()}
            className="input"
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="time" className="label">
            Time
          </label>
          <select
            {...register('time')}
            className="input"
          >
            <option value="">Select time</option>
            {timeSlots.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
          {errors.time && (
            <p className="mt-1 text-sm text-red-600">{errors.time.message}</p>
          )}
        </div>
      </div>

      <div className="flex space-x-3 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary"
        >
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          Schedule Visit
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CreateVisitForm;