import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { useFinanceVisits } from '@/hooks/useApi';
import { VisitStatus } from '@/types';
import { formatDate, formatCurrency, getVisitStatusColor, getVisitStatusText } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const FinanceVisitsPage: React.FC = () => {
  const [filters, setFilters] = useState({
    doctorName: '',
    patientName: '',
    visitId: '',
    status: undefined as VisitStatus | undefined,
    from: '',
    to: '',
    page: 1,
    pageSize: 10,
    sort: 'createdAt',
    order: 'desc' as 'asc' | 'desc'
  });

  const { data: visitsData, isLoading } = useFinanceVisits(filters);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset page when filters change
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      doctorName: '',
      patientName: '',
      visitId: '',
      status: undefined,
      from: '',
      to: '',
      page: 1,
      pageSize: 10,
      sort: 'createdAt',
      order: 'desc'
    });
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

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Visit Search</h1>
        <p className="text-gray-600">Search and review all visits with advanced filtering</p>
      </div>

      {/* Search Filters */}
      <div className="card p-6 mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="h-5 w-5 text-gray-600" />
          <h2 className="text-lg font-medium text-gray-900">Filters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="doctorName" className="label">
              Doctor Name
            </label>
            <input
              id="doctorName"
              type="text"
              value={filters.doctorName}
              onChange={(e) => handleFilterChange('doctorName', e.target.value)}
              placeholder="Search by doctor..."
              className="input"
            />
          </div>

          <div>
            <label htmlFor="patientName" className="label">
              Patient Name
            </label>
            <input
              id="patientName"
              type="text"
              value={filters.patientName}
              onChange={(e) => handleFilterChange('patientName', e.target.value)}
              placeholder="Search by patient..."
              className="input"
            />
          </div>

          <div>
            <label htmlFor="visitId" className="label">
              Visit ID
            </label>
            <input
              id="visitId"
              type="text"
              value={filters.visitId}
              onChange={(e) => handleFilterChange('visitId', e.target.value)}
              placeholder="Search by visit ID..."
              className="input"
            />
          </div>

          <div>
            <label htmlFor="status" className="label">
              Status
            </label>
            <select
              id="status"
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              className="input"
            >
              <option value="">All Statuses</option>
              <option value={VisitStatus.SCHEDULED}>Scheduled</option>
              <option value={VisitStatus.IN_PROGRESS}>In Progress</option>
              <option value={VisitStatus.COMPLETED}>Completed</option>
              <option value={VisitStatus.CANCELLED}>Cancelled</option>
            </select>
          </div>

          <div>
            <label htmlFor="from" className="label">
              From Date
            </label>
            <input
              id="from"
              type="date"
              value={filters.from}
              onChange={(e) => handleFilterChange('from', e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="to" className="label">
              To Date
            </label>
            <input
              id="to"
              type="date"
              value={filters.to}
              onChange={(e) => handleFilterChange('to', e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label htmlFor="sort" className="label">
              Sort By
            </label>
            <select
              id="sort"
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input"
            >
              <option value="createdAt">Created Date</option>
              <option value="scheduledAt">Scheduled Date</option>
              <option value="totalAmount">Total Amount</option>
              <option value="doctorName">Doctor Name</option>
              <option value="patientName">Patient Name</option>
            </select>
          </div>

          <div>
            <label htmlFor="order" className="label">
              Order
            </label>
            <select
              id="order"
              value={filters.order}
              onChange={(e) => handleFilterChange('order', e.target.value as 'asc' | 'desc')}
              className="input"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        <div className="flex justify-between items-center mt-4">
          <button
            onClick={handleClearFilters}
            className="btn-secondary"
          >
            Clear Filters
          </button>
          <div className="text-sm text-gray-600">
            Showing {visits.length} of {pagination?.total || 0} visits
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scheduled
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Treatments
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {visits.map((visit) => (
                <tr key={visit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      #{visit.id.slice(-8)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatDate(visit.createdAt, 'MMM d, yyyy')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {visit.patient.fullName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {visit.patient.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {visit.doctor.fullName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {visit.doctor.email}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={getVisitStatusColor(visit.status) as any}>
                      {getVisitStatusText(visit.status)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(visit.scheduledAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatCurrency(visit.totalAmount)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {visit.treatments.length} treatment{visit.treatments.length !== 1 ? 's' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {visits.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No visits found</h3>
            <p className="text-gray-600">Try adjusting your search filters</p>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="bg-gray-50 px-6 py-3 flex justify-between items-center">
            <div className="text-sm text-gray-700">
              Showing page {pagination.page} of {pagination.totalPages}
            </div>
            <div className="flex space-x-2">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => handleFilterChange('page', pageNum)}
                    className={`px-3 py-1 text-sm rounded ${
                      pagination.page === pageNum
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceVisitsPage;