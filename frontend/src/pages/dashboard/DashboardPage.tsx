import React from 'react';
import { DollarSign, Activity, Users, TrendingUp, Calendar } from 'lucide-react';
import { useDashboardStats } from '@/hooks/useApi';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';

const DashboardPage: React.FC = () => {
  const { data: stats, isLoading, error } = useDashboardStats();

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
        <p>Error loading dashboard data. Please try again.</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center text-gray-600">
        <p>No dashboard data available.</p>
      </div>
    );
  }

  const totalVisits = Object.values(stats.visitsByStatus).reduce((sum, count) => sum + count, 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Healthcare management system analytics and insights</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Today's Revenue */}
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Today's Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(stats.todayRevenue)}
              </p>
            </div>
          </div>
        </div>

        {/* Total Visits */}
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Activity className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Visits</p>
              <p className="text-2xl font-bold text-gray-900">{totalVisits}</p>
            </div>
          </div>
        </div>

        {/* Active Doctors */}
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-warning-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Top Doctors</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.topDoctorsByRevenue.length}
              </p>
            </div>
          </div>
        </div>

        {/* Completed Visits */}
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-success-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.visitsByStatus.COMPLETED}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visit Status Distribution */}
        <div className="card p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Activity className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Visit Status Distribution</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="scheduled">Scheduled</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-medium text-gray-900">
                  {stats.visitsByStatus.SCHEDULED}
                </span>
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-warning-500 h-2 rounded-full"
                    style={{
                      width: `${totalVisits > 0 ? (stats.visitsByStatus.SCHEDULED / totalVisits) * 100 : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="in-progress">In Progress</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-medium text-gray-900">
                  {stats.visitsByStatus.IN_PROGRESS}
                </span>
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full"
                    style={{
                      width: `${totalVisits > 0 ? (stats.visitsByStatus.IN_PROGRESS / totalVisits) * 100 : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="completed">Completed</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-medium text-gray-900">
                  {stats.visitsByStatus.COMPLETED}
                </span>
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-success-500 h-2 rounded-full"
                    style={{
                      width: `${totalVisits > 0 ? (stats.visitsByStatus.COMPLETED / totalVisits) * 100 : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Badge variant="cancelled">Cancelled</Badge>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-medium text-gray-900">
                  {stats.visitsByStatus.CANCELLED}
                </span>
                <div className="w-20 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gray-500 h-2 rounded-full"
                    style={{
                      width: `${totalVisits > 0 ? (stats.visitsByStatus.CANCELLED / totalVisits) * 100 : 0}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Doctors by Revenue */}
        <div className="card p-6">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Top Doctors by Revenue (30 days)</h2>
          </div>

          {stats.topDoctorsByRevenue.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No revenue data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {stats.topDoctorsByRevenue.map((doctor, index) => (
                <div key={doctor.doctorId} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        index === 2 ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {doctor.doctorName}
                      </p>
                      <p className="text-sm text-gray-500">
                        Doctor ID: {doctor.doctorId.slice(-8)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatCurrency(doctor.totalRevenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;