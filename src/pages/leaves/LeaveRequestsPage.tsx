import { useState, useEffect } from "react";
import { Calendar, Paperclip, Filter, Plus } from "lucide-react";
import {
  useGetStudentLeavesQuery,
  useGetLeaveReasonsQuery,
} from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import CreateLeaveRequestModal from "../../components/CreateLeaveRequestModal";

const LeaveRequestsPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 6;

  // Filter states
  const [filters, setFilters] = useState({
    reason_id: "",
    date_from: "",
    date_to: "",
    status: "",
  });

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Animation states
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // API queries
  const {
    data: leavesData,
    isLoading: isLoadingLeaves,
  } = useGetStudentLeavesQuery({
    student_id: studentId,
    ...(filters.reason_id && { reason_id: parseInt(filters.reason_id) }),
    ...(filters.date_from && { date_from: filters.date_from }),
    ...(filters.date_to && { date_to: filters.date_to }),
    ...(filters.status && { status: filters.status }),
  });

  const { data: reasonsData } = useGetLeaveReasonsQuery();

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      reason_id: "",
      date_from: "",
      date_to: "",
      status: "",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-6
        transform transition-all duration-700 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
                Leave Requests
              </h1>
              <p className="text-primary-100">
                View and manage your leave requests
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-white text-primary-700 px-4 py-2 rounded-lg hover:bg-primary-50 transition-colors font-medium"
            >
              <Plus size={20} />
              Request Leave
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason
              </label>
              <select
                value={filters.reason_id}
                onChange={(e) => handleFilterChange("reason_id", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Reasons</option>
                {reasonsData?.data.map((reason) => (
                  <option key={reason.id} value={reason.id}>
                    {reason.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                From Date
              </label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange("date_from", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                To Date
              </label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange("date_to", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              onClick={clearFilters}
              className="text-sm text-primary-700 hover:text-primary-800 font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Leaves Table */}
        {isLoadingLeaves ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
            <p className="mt-4 text-gray-600">Loading leave requests...</p>
          </div>
        ) : leavesData?.data && leavesData.data.length > 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Start Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      End Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Days
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Proof
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leavesData.data.map((leave, index) => (
                    <tr
                      key={leave.id}
                      className={`
                        ${getAnimationClasses(
                          "transition-all duration-300",
                          `hover:bg-gray-50 ${
                            isLoaded
                              ? "translate-y-0 opacity-100"
                              : "translate-y-6 opacity-0"
                          }`
                        )}
                      `}
                      style={{
                        transitionDelay: prefersReducedMotion
                          ? "0ms"
                          : `${200 + index * 100}ms`,
                      }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {leave.student.first_name} {leave.student.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {leave.student.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(leave.start_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(leave.end_date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {leave.no_of_days}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{leave.reason}</div>
                        <div className="text-xs text-gray-500">
                          {leave.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            leave.status
                          )}`}
                        >
                          {leave.status.charAt(0).toUpperCase() +
                            leave.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {leave.proof ? (
                          <a
                            href={leave.proof}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary-700 hover:text-primary-800"
                          >
                            <Paperclip size={14} />
                            View
                          </a>
                        ) : (
                          <span className="text-gray-400">No proof</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="text-gray-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Leave Requests Yet
            </h3>
            <p className="text-gray-600 mb-6">
              You haven't created any leave requests yet. Click the button above
              to request your first leave.
            </p>
          </div>
        )}
      </div>

      {/* Create Leave Request Modal */}
      <CreateLeaveRequestModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        studentId={studentId}
      />
    </div>
  );
};

export default LeaveRequestsPage;
