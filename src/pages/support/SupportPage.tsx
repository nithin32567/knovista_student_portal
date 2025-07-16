import { useState } from "react";
import { MessageSquare, Video, Star, Plus } from "lucide-react";

const SupportPage = () => {
  const [ratings, setRatings] = useState({
    mentor: 0,
    analyst: 0,
    officer: 0,
  });

  const supportTeam = [
    {
      id: "mentor",
      name: "Mathews K Mathew",
      role: "Personal Mentor",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-blue-500",
      badgeColor: "bg-orange-400",
      description:
        "Should you have any inquiries regarding technical matters, you may consult your personal mentor for assistance.",
    },
    {
      id: "analyst",
      name: "Mathews K Mathew",
      role: "Quality Analyst",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-teal-500",
      badgeColor: "bg-orange-400",
      description:
        "For any service-related concerns or valuable suggestions, you are welcome to reach out to our Quality Analyst.",
    },
    {
      id: "officer",
      name: "Mathews K Mathew",
      role: "Placement Officer",
      avatar: "/api/placeholder/120/120",
      bgColor: "bg-red-500",
      badgeColor: "bg-orange-400",
      description:
        "Your designated Placement Officer is available to assist you with any queries related to placements.",
    },
  ];

  const courses = [
    {
      id: 1,
      title: "Introduction to NodeJS Programming Tutorial in Malayalam",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      id: 2,
      title: "Advanced Course in Python Programming Tutorial in Malayalam",
      bgColor: "bg-blue-900",
      textColor: "text-blue-100",
    },
    {
      id: 3,
      title: "Advanced Course in Angular Programming Tutorial in Malayalam",
      bgColor: "bg-pink-500",
      textColor: "text-white",
    },
    {
      id: 4,
      title: "Introduction to Programming Tutorial in Malayalam",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
  ];

  const handleRating = (personId: string, rating: number) => {
    setRatings((prev) => ({
      ...prev,
      [personId]: rating,
    }));
  };

  const StarRating = ({
    personId,
    currentRating,
  }: {
    personId: string;
    currentRating: number;
  }) => {
    return (
      <div className="flex items-center space-x-1 mt-3">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleRating(personId, star)}
            className="focus:outline-none"
          >
            <Star
              size={16}
              className={`${
                star <= currentRating
                  ? "text-yellow-400 fill-current"
                  : "text-gray-300"
              } hover:text-yellow-400 transition-colors`}
            />
          </button>
        ))}
        <span className="text-sm text-gray-600 ml-2">Leave a rating</span>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Support Header */}
      <div className="bg-indigo-700 text-white px-4 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-1">Support</h1>
            <p className="text-indigo-100">Get in touch with us</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4 md:mt-0">
            <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center">
              <Plus size={16} className="mr-2" />
              Create Ticket
            </button>
            <button className="bg-indigo-600 hover:bg-indigo-800 border border-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center">
              <Plus size={16} className="mr-2" />
              Add Suggestion
            </button>
          </div>
        </div>
      </div>

      {/* Support Team Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {supportTeam.map((person) => (
            <div
              key={person.id}
              className="bg-white rounded-xl shadow-sm p-6 text-center"
            >
              {/* Role Badge */}
              <div
                className={`${person.badgeColor} text-white px-4 py-1 rounded-full text-sm font-medium inline-block mb-4`}
              >
                {person.role}
              </div>

              {/* Avatar */}
              <div className="flex justify-center mb-4">
                <div
                  className={`w-24 h-24 ${person.bgColor} rounded-full flex items-center justify-center`}
                >
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Name */}
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {person.name}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                {person.description}
              </p>

              {/* Contact Options */}
              <div className="flex justify-center space-x-4 mb-4">
                <button className="p-2 bg-green-500 hover:bg-green-600 rounded-full text-white transition-colors">
                  <MessageSquare size={16} />
                </button>
                <button className="p-2 bg-blue-500 hover:bg-blue-600 rounded-full text-white transition-colors">
                  <Video size={16} />
                </button>
                <button className="p-2 bg-gray-500 hover:bg-gray-600 rounded-full text-white transition-colors">
                  <MessageSquare size={16} />
                </button>
              </div>

              {/* Star Rating */}
              <StarRating
                personId={person.id}
                currentRating={ratings[person.id as keyof typeof ratings]}
              />
            </div>
          ))}
        </div>

        {/* Courses Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-700">
                Courses to get you started
              </h2>
              <p className="text-gray-500 text-sm">
                Explore courses from experienced, real-world experts.
              </p>
            </div>
            <button className="text-indigo-700 font-semibold hover:underline border border-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="group cursor-pointer">
                <div
                  className={`${course.bgColor} rounded-lg p-6 mb-3 aspect-video flex items-center justify-center relative overflow-hidden`}
                >
                  <div className="text-center">
                    {course.id === 1 && (
                      <>
                        <div
                          className={`${course.textColor} text-2xl font-bold mb-2`}
                        >
                          node
                        </div>
                        <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded">
                          JS
                        </div>
                        <div className="absolute bottom-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded">
                          20
                        </div>
                      </>
                    )}
                    {course.id === 2 && (
                      <div className="relative">
                        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
                          <div className="text-yellow-400 text-2xl">🐍</div>
                        </div>
                      </div>
                    )}
                    {course.id === 3 && (
                      <div className={`${course.textColor} text-4xl font-bold`}>
                        A
                      </div>
                    )}
                    {course.id === 4 && (
                      <>
                        <div
                          className={`${course.textColor} text-2xl font-bold mb-2`}
                        >
                          {"{}"}
                        </div>
                        <div className="absolute top-3 right-3 bg-green-500 text-white text-xs px-2 py-1 rounded">
                          JS
                        </div>
                        <div className="absolute bottom-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded">
                          18
                        </div>
                      </>
                    )}
                  </div>

                  {/* Decorative elements */}
                  <div className="absolute top-2 right-2 w-4 h-4 bg-white bg-opacity-30 rounded-full"></div>
                  <div className="absolute bottom-2 left-2 w-2 h-2 bg-white bg-opacity-40 rounded-full"></div>
                  <div className="absolute top-1/2 left-1/4 w-1 h-1 bg-white bg-opacity-50 rounded-full"></div>
                </div>

                <h3 className="font-medium text-gray-900 text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                  {course.title}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportPage;
