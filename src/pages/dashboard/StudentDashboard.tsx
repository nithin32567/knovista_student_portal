import React from "react";
import { useSelector } from "react-redux";
import { BookOpen, Clock, Trophy, TrendingUp } from "lucide-react";
import type { RootState } from "../../store/store";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const StudentDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const stats = [
    {
      title: "Courses Enrolled",
      value: "12",
      icon: BookOpen,
      color: "bg-blue-500",
    },
    { title: "Hours Learned", value: "48", icon: Clock, color: "bg-green-500" },
    { title: "Certificates", value: "5", icon: Trophy, color: "bg-yellow-500" },
    {
      title: "Streak Days",
      value: "15",
      icon: TrendingUp,
      color: "bg-purple-500",
    },
  ];

  const courses = [
    {
      id: 1,
      title: "React Advanced Patterns",
      progress: 75,
      instructor: "John Smith",
    },
    {
      id: 2,
      title: "Node.js Backend Development",
      progress: 45,
      instructor: "Sarah Johnson",
    },
    {
      id: 3,
      title: "Database Design Fundamentals",
      progress: 90,
      instructor: "Mike Brown",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Continue your learning journey and achieve your goals.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <div className="flex items-center">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* My Courses */}
      <Card>
        <Card.Header>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            My Courses
          </h2>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </Card.Header>
        <Card.Body>
          <div className="space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="border border-gray-200 dark:border-gray-600 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {course.title}
                  </h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {course.progress}%
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  by {course.instructor}
                </p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
                <Button size="sm" fullWidth>
                  Continue Learning
                </Button>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default StudentDashboard;
