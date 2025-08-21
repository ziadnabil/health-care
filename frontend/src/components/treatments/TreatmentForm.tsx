import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { treatmentSchema, TreatmentFormData } from '@/lib/validations';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface TreatmentFormProps {
  initialData?: Partial<TreatmentFormData>;
  onSubmit: (data: TreatmentFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  submitLabel?: string;
}

const TreatmentForm: React.FC<TreatmentFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = 'Add Treatment',
}) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<TreatmentFormData>({
    resolver: zodResolver(treatmentSchema),
    defaultValues: initialData,
  });

  const quantity = watch('quantity', 1);
  const unitPrice = watch('unitPrice', 0);
  const lineTotal = quantity * unitPrice;

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const handleFormSubmit = async (data: TreatmentFormData) => {
    try {
      await onSubmit(data);
      if (!initialData) {
        reset();
      }
    } catch (error) {
      
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">
          Treatment Name
        </label>
        <input
          {...register('name')}
          type="text"
          className="input"
          placeholder="Enter treatment name"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="quantity" className="label">
            Quantity
          </label>
          <input
            {...register('quantity', { valueAsNumber: true })}
            type="number"
            min="1"
            className="input"
            placeholder="1"
          />
          {errors.quantity && (
            <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="unitPrice" className="label">
            Unit Price
          </label>
          <input
            {...register('unitPrice', { valueAsNumber: true })}
            type="number"
            min="0"
            step="0.01"
            className="input"
            placeholder="0.00"
          />
          {errors.unitPrice && (
            <p className="mt-1 text-sm text-red-600">{errors.unitPrice.message}</p>
          )}
        </div>
      </div>

      {lineTotal > 0 && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Line Total:</span>
            <span className="text-lg font-semibold text-gray-900">
              {formatCurrency(lineTotal)}
            </span>
          </div>
        </div>
      )}

      <div className="flex space-x-3 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary"
        >
          {isLoading && <LoadingSpinner size="sm" className="mr-2" />}
          {submitLabel}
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

export default TreatmentForm;