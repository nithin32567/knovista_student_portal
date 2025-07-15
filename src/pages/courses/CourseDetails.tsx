import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Play,
  Clock,
  Users,
  Star,
  Download,
  BookOpen,
  CheckCircle,
} from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

const CourseDetail: React.FC = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("overview");

  // Mock course data - in real app, fetch based on id
  const course = {
    id: 1,
    title: "React Advanced Patterns",
    description:
      "Master advanced React patterns and best practices for building scalable applications. This comprehensive course covers hooks, context, performance optimization, and modern React architecture.",
    instructor: "John Smith",
    instructorBio:
      "Senior React Developer with 8+ years of experience at top tech companies.",
    instructorAvatar: "👨‍💻",
    category: "Frontend Development",
    duration: "12 hours",
    students: 1234,
    rating: 4.8,
    reviews: 156,
    price: "Free",
    level: "Advanced",
    image: "🚀",
    enrolled: false,
    progress: 0,
    lastUpdated: "December 2024",
    language: "English",
    prerequisites: ["Basic React knowledge", "JavaScript ES6+", "HTML & CSS"],
    whatYouWillLearn: [
      "Advanced React Hooks patterns",
      "Performance optimization techniques",
      "State management best practices",
      "Testing React applications",
      "Building scalable component libraries",
    ],
  };

  const curriculum = [
    {
      title: "Introduction to Advanced Patterns",
      lessons: [
        { title: "Course Overview", duration: "5 min", completed: false },
        {
          title: "Setting Up Development Environment",
          duration: "10 min",
          completed: false,
        },
        {
          title: "Review of React Fundamentals",
          duration: "15 min",
          completed: false,
        },
      ],
    },
    {
      title: "Custom Hooks Mastery",
      lessons: [
        {
          title: "Creating Custom Hooks",
          duration: "20 min",
          completed: false,
        },
        {
          title: "Advanced Hook Patterns",
          duration: "25 min",
          completed: false,
        },
        {
          title: "Hook Testing Strategies",
          duration: "18 min",
          completed: false,
        },
      ],
    },
    {
      title: "Performance Optimization",
      lessons: [
        {
          title: "React.memo and useMemo",
          duration: "22 min",
          completed: false,
        },
        {
          title: "useCallback Best Practices",
          duration: "16 min",
          completed: false,
        },
        {
          title: "Lazy Loading and Suspense",
          duration: "30 min",
          completed: false,
        },
      ],
    },
  ];

  const reviews = [
    {
      id: 1,
      user: "Alice Johnson",
      avatar: "👩‍💼",
      rating: 5,
      comment: "Excellent course! The advanced patterns are explained clearly.",
      date: "2 weeks ago",
    },
    {
      id: 2,
      user: "Bob Wilson",
      avatar: "👨‍🔬",
      rating: 4,
      comment: "Great content, though some parts could be more detailed.",
      date: "1 month ago",
    },
  ];

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "curriculum", label: "Curriculum" },
    { id: "reviews", label: "Reviews" },
    { id: "instructor", label: "Instructor" },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Back Button */}
      <Link
        to="/courses"
        className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Courses
      </Link>

      {/* Course Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-6">
            <div className="text-center">
              <span className="text-6xl mb-4 block">{course.image}</span>
              <Button leftIcon={<Play className="h-5 w-5" />}>
                Watch Preview
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 text-sm rounded-full ${
                  course.level === "Beginner"
                    ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                    : course.level === "Intermediate"
                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                    : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                }`}
              >
                {course.level}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {course.category}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {course.title}
            </h1>

            <p className="text-lg text-gray-600 dark:text-gray-400">
              {course.description}
            </p>

            <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {course.duration}
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {course.students.toLocaleString()} students
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                {course.rating} ({course.reviews} reviews)
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-6">
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-primary-600 dark:text-primary-400 mb-2">
                {course.price}
              </div>
              {course.enrolled ? (
                <div className="space-y-3">
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3">
                    <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mx-auto mb-1" />
                    <p className="text-sm text-green-700 dark:text-green-400">
                      Enrolled
                    </p>
                  </div>
                  <Button fullWidth>Continue Learning</Button>
                </div>
              ) : (
                <Button fullWidth>Enroll Now</Button>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Instructor:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {course.instructor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Duration:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {course.duration}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Language:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {course.language}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Last Updated:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {course.lastUpdated}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
              <Button
                variant="outline"
                fullWidth
                leftIcon={<Download className="h-4 w-4" />}
              >
                Download Resources
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                What you'll learn
              </h3>
              <ul className="space-y-2">
                {course.whatYouWillLearn.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Prerequisites
              </h3>
              <ul className="space-y-2">
                {course.prerequisites.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <BookOpen className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === "curriculum" && (
          <div className="space-y-6">
            {curriculum.map((section, sectionIndex) => (
              <Card key={sectionIndex}>
                <Card.Header>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {section.title}
                  </h3>
                </Card.Header>
                <Card.Body>
                  <div className="space-y-3">
                    {section.lessons.map((lesson, lessonIndex) => (
                      <div
                        key={lessonIndex}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="flex items-center gap-3">
                          <Play className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900 dark:text-white">
                            {lesson.title}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {lesson.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-6">
            {reviews.map((review) => (
              <Card key={review.id}>
                <div className="flex items-start gap-4">
                  <span className="text-2xl">{review.avatar}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {review.user}
                      </span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {review.date}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {review.comment}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "instructor" && (
          <Card>
            <div className="flex items-start gap-4">
              <span className="text-4xl">{course.instructorAvatar}</span>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {course.instructor}
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                  {course.instructorBio}
                </p>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default CourseDetail;
