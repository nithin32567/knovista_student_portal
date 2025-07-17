import { useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  Maximize,
  SkipBack,
  SkipForward,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

const CoursePage = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(620); // 10:20 in seconds
  const [volume, setVolume] = useState(80);
  const [expandedSections, setExpandedSections] = useState(["section1"]);
  const [currentLesson, setCurrentLesson] = useState("intro");

  const courseData = {
    title: "Digital Marketing",
    sections: [
      {
        id: "section1",
        title: "Section 1",
        progress: "0/3",
        duration: "25 min",
        lessons: [
          {
            id: "intro",
            title: "Introduction",
            duration: "5 min",
            completed: false,
            hasMaterials: true,
          },
          {
            id: "html-bold",
            title: "How to Bold and Italic in HTML",
            duration: "8 min",
            completed: false,
            hasMaterials: false,
          },
          {
            id: "html-redirect",
            title: "How to Redirect to Other Html page",
            duration: "12 min",
            completed: false,
            hasMaterials: false,
          },
        ],
      },
      {
        id: "section2",
        title: "Section 2",
        progress: "0/8",
        duration: "47 min",
        lessons: [
          {
            id: "table-intro",
            title: "What is Table How to Code",
            duration: "15 min",
            completed: false,
            hasMaterials: true,
          },
        ],
      },
    ],
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const selectLesson = (lessonId: string) => {
    setCurrentLesson(lessonId);
    setCurrentTime(0);
    setIsPlaying(false);
  };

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

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Course Header */}
      <div className="bg-indigo-700 text-white px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-medium">{courseData.title}</h1>
          <button className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded-lg font-medium transition-colors">
            🔓 Unlock Next Module?
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 p-4">
        {/* Video Player Section */}
        <div className="flex-1">
          <div className="bg-black rounded-lg overflow-hidden relative aspect-video">
            {/* Video Thumbnail/Player */}
            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center">
              <img
                src="/api/placeholder/800/450"
                alt="Dream Pulse Template"
                className="w-full h-full object-cover opacity-80"
              />

              {/* Play Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-6 transition-all"
                >
                  {isPlaying ? (
                    <Pause size={48} className="text-white" />
                  ) : (
                    <Play size={48} className="text-white ml-2" />
                  )}
                </button>
              </div>

              {/* Course Title Overlay */}
              <div className="absolute top-4 left-4 bg-black bg-opacity-50 rounded p-3">
                <h2 className="text-white font-bold text-lg">DREAM PULSE</h2>
                <p className="text-gray-300 text-sm">Bootstrap Template</p>
              </div>

              {/* Navigation Menu Overlay */}
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 space-y-2">
                <div className="bg-black bg-opacity-50 rounded p-2">
                  <div className="text-orange-400 text-sm font-medium mb-2">
                    INTRO
                  </div>
                  <div className="text-white text-sm mb-2">ABOUT</div>
                  <div className="text-white text-sm mb-2">WORK</div>
                  <div className="text-white text-sm mb-2">CLIENTS</div>
                  <div className="text-purple-400 text-sm font-medium border-b-2 border-purple-400 pb-1">
                    LET'S TALK
                  </div>
                </div>
              </div>

              {/* Video Controls */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="w-full bg-gray-600 rounded-full h-1">
                    <div
                      className="bg-white h-1 rounded-full transition-all duration-300"
                      style={{ width: `${(currentTime / duration) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Control Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button className="text-white hover:text-gray-300">
                      <SkipBack size={20} />
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="text-white hover:text-gray-300"
                    >
                      {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </button>
                    <button className="text-white hover:text-gray-300">
                      <SkipForward size={20} />
                    </button>
                    <span className="text-white text-sm">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Volume2 size={20} className="text-white" />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-20 accent-white"
                      />
                    </div>
                    <button className="text-white hover:text-gray-300">
                      <Maximize size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Course Content Sidebar */}
        <div className="w-full lg:w-96">
          <div className="bg-white rounded-lg shadow-sm">
            {/* Sidebar Header */}
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-1">
                Course content
              </h3>
            </div>

            {/* Course Sections */}
            <div className="max-h-96 overflow-y-auto">
              {courseData.sections.map((section) => (
                <div key={section.id} className="border-b border-gray-100">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      {expandedSections.includes(section.id) ? (
                        <ChevronDown size={16} className="text-gray-400" />
                      ) : (
                        <ChevronRight size={16} className="text-gray-400" />
                      )}
                      <div className="text-left">
                        <h4 className="font-medium text-gray-900">
                          {section.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {section.progress} | {section.duration}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* Section Lessons */}
                  {expandedSections.includes(section.id) && (
                    <div className="pb-2">
                      {section.lessons.map((lesson) => (
                        <button
                          key={lesson.id}
                          onClick={() => selectLesson(lesson.id)}
                          className={`w-full p-3 pl-12 flex items-center space-x-3 hover:bg-gray-50 transition-colors ${
                            currentLesson === lesson.id
                              ? "bg-indigo-50 border-r-2 border-indigo-600"
                              : ""
                          }`}
                        >
                          {/* Lesson Thumbnail */}
                          <div className="w-12 h-8 bg-gray-800 rounded flex items-center justify-center relative overflow-hidden">
                            <Play size={12} className="text-white" />
                            {lesson.completed && (
                              <div className="absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full"></div>
                            )}
                          </div>

                          {/* Lesson Info */}
                          <div className="flex-1 text-left">
                            <h5 className="text-sm font-medium text-gray-900">
                              {lesson.title}
                            </h5>
                            <p className="text-xs text-gray-500">
                              {lesson.duration}
                            </p>
                          </div>

                          {/* Materials Button */}
                          {lesson.hasMaterials && (
                            <button className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium hover:bg-yellow-200 transition-colors">
                              Materials
                            </button>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Courses Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">
            Courses to get you started
          </h2>
          <p className="text-gray-500 text-sm mb-4">
            Explore courses from experienced, real-world experts.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                </div>

                <h3 className="font-medium text-gray-900 text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                  {course.title}
                </h3>
              </div>
            ))}
          </div>
          <div className="flex justify-end mt-4">
            <button className="text-indigo-700 font-semibold hover:underline">
              View All
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePage;
