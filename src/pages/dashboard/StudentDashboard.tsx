import React from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";

const StudentDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const courses = [
    {
      id: 1,
      title: "Introduction to NodeJS Programming Tutorial in Malayalam",
      image: "/api/placeholder/400/160",
    },
    {
      id: 2,
      title: "Advanced Course in Python Programming Tutorial in Malayalam",
      image: "/api/placeholder/400/160",
    },
    {
      id: 3,
      title: "Advanced Course in Angular Programming Tutorial in Malayalam",
      image: "/api/placeholder/400/160",
    },
  ];

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="bg-indigo-700 py-4 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center space-x-3 mb-2 md:mb-0">
            <span className="text-2xl">🌞</span>
            <span className="text-lg text-white font-medium">
              Good Morning,{" "}
              <span className="text-yellow-300 font-semibold">
                {user?.name || "Midhun"}
              </span>
            </span>
            <span className="ml-2 text-white text-sm">Dashboard</span>
          </div>
          <div className="flex items-center space-x-6 text-white text-sm">
            <span>
              Videos:{" "}
              <span className="font-semibold text-yellow-300">20/45</span>
            </span>
            <span>
              Expires on:{" "}
              <span className="font-semibold text-yellow-300">28-06-2026</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        {/* Streak & Progress Bar */}
        <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <svg
              className="w-8 h-8 text-indigo-700"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 2v2m0 16v2m8-10h2M2 12H4m15.364-7.364l1.414 1.414M4.222 19.778l1.414-1.414M19.778 19.778l-1.414-1.414M4.222 4.222l1.414 1.414"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div className="text-gray-700 font-semibold">Current streak</div>
              <div className="text-gray-500 text-sm">Current course status</div>
            </div>
          </div>
          <div className="flex-1 mx-0 md:mx-8">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-700 font-medium">
                Digital Marketing
              </span>
              <span className="text-gray-500 text-xs">60% completed</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-indigo-700 h-3 rounded-full"
                style={{ width: "60%" }}
              ></div>
            </div>
          </div>
          <button className="mt-4 md:mt-0 bg-indigo-700 text-white px-4 py-2 rounded font-semibold hover:bg-indigo-800 transition">
            Go to Next Chapter
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-4 flex flex-col items-center">
            <svg
              className="w-6 h-6 text-indigo-700 mb-2"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M8 17l4 4 4-4m-4-5v9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-gray-700 text-sm font-medium text-center">
              Total Leaves Taken
            </span>
            <span className="text-indigo-700 text-2xl font-bold mt-1">05</span>
            <a
              href="#"
              className="text-indigo-700 text-xs mt-2 hover:underline"
            >
              View All
            </a>
          </div>

          <div className="bg-white rounded-xl shadow p-4 flex flex-col items-center">
            <svg
              className="w-6 h-6 text-indigo-700 mb-2"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-gray-700 text-sm font-medium text-center">
              Request for a Leave
            </span>
            <a
              href="#"
              className="text-indigo-700 text-xs mt-4 hover:underline"
            >
              Request
            </a>
          </div>

          <div className="bg-white rounded-xl shadow p-4 flex flex-col items-center">
            <svg
              className="w-6 h-6 text-indigo-700 mb-2"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-gray-700 text-sm font-medium text-center">
              Course Extension
            </span>
            <a
              href="#"
              className="text-indigo-700 text-xs mt-4 hover:underline"
            >
              Create Request
            </a>
          </div>

          <div className="bg-white rounded-xl shadow p-4 flex flex-col items-center">
            <svg
              className="w-6 h-6 text-indigo-700 mb-2"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1-1 1.5-1 2.5V15h-7v-2.5c0-1-1-1.5-1-2.5 0-1.657 1.79-3 4-3 1.742 0 3.223.835 3.772 2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10.29 21.359a1 1 0 001.42 0l4.95-4.95a1 1 0 000-1.42L12 10.34l-4.66 4.65a1 1 0 000 1.42l4.95 4.95z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-gray-700 text-sm font-medium text-center">
              Support Center
            </span>
            <a
              href="#"
              className="text-indigo-700 text-xs mt-4 hover:underline"
            >
              Click Here
            </a>
          </div>
        </div>

        {/* Progress & Quote Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Program Progress */}
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-gray-700 font-semibold mb-2">
              Program Progress
            </span>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg
                className="absolute top-0 left-0 w-full h-full transform -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#4f46e5"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray="282.74"
                  strokeDashoffset="113.1"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-3xl font-bold text-indigo-700">60%</span>
            </div>
          </div>

          {/* Placements */}
          <div className="bg-white rounded-xl shadow p-6 flex flex-col items-center">
            <span className="text-gray-700 font-semibold mb-2">Placements</span>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg
                className="absolute top-0 left-0 w-full h-full transform -rotate-90"
                viewBox="0 0 100 100"
              >
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="#4f46e5"
                  strokeWidth="10"
                  fill="none"
                  strokeDasharray="282.74"
                  strokeDashoffset="169.64"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-3xl font-bold text-indigo-700">40%</span>
            </div>
          </div>

          {/* Today's Quote */}
          <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-between h-full">
            <div className="mb-4">
              <span className="text-gray-700 font-semibold mb-2 block">
                Today's Quote
              </span>
              <div className="flex items-start space-x-2">
                <svg
                  className="w-6 h-6 text-indigo-700 mt-1 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 17a4 4 0 01-4-4V7a4 4 0 014-4h6a4 4 0 014 4v6a4 4 0 01-4 4H9z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div>
                  <p className="text-indigo-700 font-medium text-sm leading-relaxed">
                    Education is the most powerful weapon which you can use to
                    change the world.
                  </p>
                  <span className="text-gray-500 text-sm">
                    — Nelson Mandela
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-start space-x-2 mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <svg
                className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 9v2m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-yellow-800 text-xs leading-relaxed">
                Server was down for 4 days (15-07-2025 to 19-07-2025) due to
                maintenance; lost days will be added back!
              </span>
            </div>
          </div>
        </div>

        {/* Courses to get you started */}
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            Courses to get you started
          </h2>
          <p className="text-gray-500 text-sm mb-4">
            Explore courses from experienced, real-world experts.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
              >
                <img
                  src={course.image}
                  alt={course.title}
                  className="w-full h-40 object-cover bg-gradient-to-br from-indigo-100 to-purple-100"
                />
                <div className="p-4">
                  <h3 className="text-gray-800 font-semibold text-base mb-2 leading-tight">
                    {course.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-4">
            <a
              href="#"
              className="text-indigo-700 font-semibold hover:underline"
            >
              View All
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
