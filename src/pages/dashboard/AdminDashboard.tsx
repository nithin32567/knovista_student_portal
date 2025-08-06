import React from "react";
import { useSelector } from "react-redux";
import {
  Users,
  BookOpen,
  TrendingUp,
  DollarSign,
  UserPlus,
  FileText,
} from "lucide-react";
import type { RootState } from "../../store/store";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const AdminDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const stats = [
    {
      title: "Total Students",
      value: "1,234",
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Active Internships",
      value: "56",
      icon: BookOpen,
      color: "bg-green-500",
    },
    {
      title: "Revenue",
      value: "$12,340",
      icon: DollarSign,
      color: "bg-yellow-500",
    },
    {
      title: "Growth",
      value: "+15%",
      icon: TrendingUp,
      color: "bg-purple-500",
    },
  ];

  const recentActivities = [
    { action: "New student registered", user: "John Doe", time: "2 mins ago" },
    { action: "Course completed", user: "Jane Smith", time: "15 mins ago" },
    { action: "Payment received", user: "Mike Johnson", time: "1 hour ago" },
    {
      action: "New course published",
      user: "Sarah Wilson",
      time: "2 hours ago",
    },
  ];

  const quickActions = [
    { title: "Add New Course", icon: BookOpen, color: "bg-blue-500" },
    { title: "Manage Users", icon: Users, color: "bg-green-500" },
    { title: "View Reports", icon: FileText, color: "bg-purple-500" },
    { title: "Add Instructor", icon: UserPlus, color: "bg-orange-500" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Admin Dashboard 👨‍💼
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back, {user?.name}. Here's what's happening with your
          platform.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card>
          <Card.Header>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Quick Actions
            </h2>
          </Card.Header>
          <Card.Body>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className={`${action.color} p-2 rounded-lg w-fit mb-2`}>
                    <action.icon className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {action.title}
                  </p>
                </button>
              ))}
            </div>
          </Card.Body>
        </Card>

        {/* Recent Activities */}
        <Card>
          <Card.Header>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Recent Activities
            </h2>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Card.Header>
          <Card.Body>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
