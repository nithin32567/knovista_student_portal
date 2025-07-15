import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Filter, Clock, Users, Star } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";

const CourseList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    { id: "all", name: "All Courses" },
    { id: "frontend", name: "Frontend" },
    { id: "backend", name: "Backend" },
    { id: "mobile", name: "Mobile" },
    { id: "data", name: "Data Science" },
  ];

  const courses = [
    {
      id: 1,
      title: "React Advanced Patterns",
      description:
        "Master advanced React patterns and best practices for building scalable applications.",
      instructor: "John Smith",
      category: "frontend",
      duration: "12 hours",
      students: 1234,
      rating: 4.8,
      price: "Free",
      image: "🚀",
      level: "Advanced",
    },
    {
      id: 2,
      title: "Node.js Backend Development",
      description:
        "Build robust backend APIs with Node.js, Express, and MongoDB.",
      instructor: "Sarah Johnson",
      category: "backend",
      duration: "16 hours",
      students: 892,
      rating: 4.7,
      price: "$49",
      image: "⚡",
      level: "Intermediate",
    },
    {
      id: 3,
      title: "Mobile App Development with React Native",
      description:
        "Create cross-platform mobile apps using React Native and Expo.",
      instructor: "Mike Brown",
      category: "mobile",
      duration: "20 hours",
      students: 567,
      rating: 4.9,
      price: "$79",
      image: "📱",
      level: "Beginner",
    },
    {
      id: 4,
      title: "Data Science with Python",
      description:
        "Learn data analysis, visualization, and machine learning with Python.",
      instructor: "Emily Davis",
      category: "data",
      duration: "24 hours",
      students: 2103,
      rating: 4.6,
      price: "$99",
      image: "📊",
      level: "Intermediate",
    },
    {
      id: 5,
      title: "Frontend Fundamentals",
      description: "Master HTML, CSS, and JavaScript from scratch.",
      instructor: "Alex Wilson",
      category: "frontend",
      duration: "18 hours",
      students: 3456,
      rating: 4.8,
      price: "Free",
      image: "🎨",
      level: "Beginner",
    },
    {
      id: 6,
      title: "Database Design & SQL",
      description: "Design efficient databases and write complex SQL queries.",
      instructor: "Lisa Chen",
      category: "backend",
      duration: "14 hours",
      students: 1789,
      rating: 4.7,
      price: "$59",
      image: "🗄️",
      level: "Intermediate",
    },
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Courses
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Discover and enroll in courses to advance your skills
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <Button variant="outline" leftIcon={<Filter className="h-4 w-4" />}>
            Filter
          </Button>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Showing {filteredCourses.length} of {courses.length} courses
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <Card key={course.id} hover>
            <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-4">
              <span className="text-4xl">{course.image}</span>
            </div>

            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      course.level === "Beginner"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                        : course.level === "Intermediate"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                    }`}
                  >
                    {course.level}
                  </span>
                </div>
                <span className="font-semibold text-primary-600 dark:text-primary-400">
                  {course.price}
                </span>
              </div>

              <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                {course.title}
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {course.description}
              </p>

              <p className="text-sm text-gray-500 dark:text-gray-400">
                by {course.instructor}
              </p>

              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course.duration}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {course.students.toLocaleString()}
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {course.rating}
                </div>
              </div>

              <Link to={`/courses/${course.id}`}>
                <Button fullWidth>View Course</Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No courses found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Try adjusting your search or filter criteria
          </p>
          <Button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("all");
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
};

export default CourseList;
