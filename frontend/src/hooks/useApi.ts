import { useQuery, useMutation, useQueryClient } from 'react-query';
import api from '@/lib/api';
import {
  Visit,
  Doctor,
  CreateVisitData,
  CreateTreatmentData,
  UpdateTreatmentData,
  PaginatedResponse,
  FinanceSearchParams,
  DashboardStats,
} from '@/types';
import { toast } from 'react-hot-toast';

// Visit hooks
export const useVisits = (params?: {
  mine?: boolean;
  doctor?: boolean;
  status?: string;
  page?: number;
  pageSize?: number;
}) => {
  return useQuery(['visits', params], async () => {
    const response = await api.get<PaginatedResponse<Visit>>('/visits', { params });
    return response.data;
  });
};

export const useVisit = (visitId: string) => {
  return useQuery(['visit', visitId], async () => {
    const response = await api.get<Visit>(`/visits/${visitId}`);
    return response.data;
  });
};

export const useCreateVisit = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (data: CreateVisitData) => {
      console.log('Making API call to create visit:', data);
      return api.post('/visits', data);
    },
    {
      onSuccess: (response) => {
        console.log('Visit created successfully, response:', response);
        queryClient.invalidateQueries('visits');
        toast.success('Visit scheduled successfully!');
      },
      onError: (error: any) => {
        console.error('API error creating visit:', error);
        const message = error.response?.data?.message || 'Failed to schedule visit';
        toast.error(message);
      },
    }
  );
};

export const useStartVisit = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (visitId: string) => api.patch(`/visits/${visitId}/start`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visits');
        queryClient.invalidateQueries('visit');
        toast.success('Visit started successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to start visit';
        toast.error(message);
      },
    }
  );
};

export const useCompleteVisit = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (visitId: string) => api.patch(`/visits/${visitId}/complete`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visits');
        queryClient.invalidateQueries('visit');
        toast.success('Visit completed successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to complete visit';
        toast.error(message);
      },
    }
  );
};

export const useCancelVisit = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (visitId: string) => api.patch(`/visits/${visitId}/cancel`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visits');
        queryClient.invalidateQueries('visit');
        toast.success('Visit cancelled successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to cancel visit';
        toast.error(message);
      },
    }
  );
};

// Doctor hooks
export const useDoctors = () => {
  return useQuery(['doctors'], async () => {
    const response = await api.get<Doctor[]>('/doctors');
    return response.data;
  });
};

// Treatment hooks
export const useAddTreatment = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ visitId, data }: { visitId: string; data: CreateTreatmentData }) =>
      api.post(`/visits/${visitId}/treatments`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visit');
        queryClient.invalidateQueries('visits');
        toast.success('Treatment added successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to add treatment';
        toast.error(message);
      },
    }
  );
};

export const useUpdateTreatment = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    ({ treatmentId, data }: { treatmentId: string; data: UpdateTreatmentData }) =>
      api.patch(`/treatments/${treatmentId}`, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visit');
        queryClient.invalidateQueries('visits');
        toast.success('Treatment updated successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to update treatment';
        toast.error(message);
      },
    }
  );
};

export const useDeleteTreatment = () => {
  const queryClient = useQueryClient();
  
  return useMutation(
    (treatmentId: string) => api.delete(`/treatments/${treatmentId}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('visit');
        queryClient.invalidateQueries('visits');
        toast.success('Treatment deleted successfully!');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to delete treatment';
        toast.error(message);
      },
    }
  );
};

// Finance hooks
export const useFinanceVisits = (params: FinanceSearchParams) => {
  return useQuery(['finance-visits', params], async () => {
    // Filter out empty string values to avoid validation errors
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => value !== '' && value !== undefined && value !== null)
    );
    
    console.log('Finance visits API call with params:', cleanParams);
    const response = await api.get<PaginatedResponse<Visit>>('/finance/visits', { params: cleanParams });
    return response.data;
  });
};

export const useDashboardStats = () => {
  return useQuery(['dashboard-stats'], async () => {
    console.log('Fetching dashboard stats from /dashboard/stats');
    const response = await api.get<DashboardStats>('/dashboard/stats');
    console.log('Dashboard stats response:', response.data);
    return response.data;
  });
};