import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Play,
  Lock,
  Clock,
  FileText,
  Video,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  Loader,
  Unlock,
  AlertCircle,
} from "lucide-react";
import { useGetStudentSectionDetailsQuery } from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import VideoPlayer from "@/components/VideoPlayer";
import FileViewer from "@/components/FileViewer";

const InternshipDetailsPage = () => {
  const { sectionId } = useParams<{ sectionId: string }>();
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Get current user from auth state
  const { user } = useSelector((state: RootState) => state.auth);

  // Fetch course details
  const {
    data: courseData,
    isLoading,
    error,
    refetch,
  } = useGetStudentSectionDetailsQuery(
    {
      student_id: user?.id || 0,
      section_id: parseInt(sectionId || "0"),
    },
    { skip: !user?.id || !sectionId }
  );

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const toggleModule = (moduleIndex: number) => {
    setExpandedModules((prev) =>
      prev.includes(moduleIndex)
        ? prev.filter((i) => i !== moduleIndex)
        : [...prev, moduleIndex]
    );
  };

  const getModuleStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Unlock size={16} className="text-green-500" />;
      case "pending":
        return <Loader size={16} className="text-yellow-500 animate-spin" />;
      case "completed":
        return <CheckCircle size={16} className="text-blue-500" />;
      case "new":
      default:
        return <Lock size={16} className="text-red-500" />;
    }
  };

  const getModuleStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20";
      case "pending":
        return "border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-900/20";
      case "completed":
        return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20";
      case "new":
      default:
        return "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20";
    }
  };

  const getTopicStatusIcon = (status: string, type: string) => {
    const baseIcon =
      type === "Video" ? <Video size={14} /> : <FileText size={14} />;

    switch (status) {
      case "completed":
        return <CheckCircle size={14} className="text-green-500" />;
      case "active":
        return <div className="text-blue-500">{baseIcon}</div>;
      default:
        return <div className="text-gray-400">{baseIcon}</div>;
    }
  };

  const canAccessTopic = (moduleStatus: string, _topicStatus: string) => {
    return moduleStatus === "active" || moduleStatus === "completed";
  };

  const getTotalProgress = () => {
    if (!courseData?.data.modules)
      return { completed: 0, total: 0, percentage: 0 };

    const totalTopics = courseData.data.modules.reduce(
      (sum, module) => sum + module.topics.length,
      0
    );
    const completedTopics = courseData.data.modules.reduce(
      (sum, module) =>
        sum +
        module.topics.filter(
          (topic) => topic.student_topic_status === "completed"
        ).length,
      0
    );

    return {
      completed: completedTopics,
      total: totalTopics,
      percentage:
        totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
    };
  };

  const handleTopicClick = (topic: any, moduleStatus: string) => {
    if (canAccessTopic(moduleStatus, topic.student_topic_status)) {
      setSelectedTopic(topic);
      // Mark topic as started if it's new
      if (topic.student_topic_status === "new") {
        // You can add an API call here to update topic status to 'active'
        // updateTopicStatus({ topicId: topic.id, status: 'active' });
      }
    }
  };

  const handleVideoStart = () => {
    // Called when video starts playing
    console.log("Video started");
  };

  const handleVideoEnd = () => {
    // Called when video ends - you can mark topic as completed
    console.log("Video ended");
    // updateTopicStatus({ topicId: selectedTopic.id, status: 'completed' });
  };

  const handleVideoProgress = (progress: number) => {
    // Called during video playback with progress percentage
    console.log("Video progress:", progress);
  };

  const handleFileAccess = () => {
    // Called when file is accessed (preview or download)
    console.log("File accessed");
    // updateTopicStatus({ topicId: selectedTopic.id, status: 'active' });
  };

  if (isLoading) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
        <div className="animate-pulse p-8">
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-4 w-1/3"></div>
          <div className="flex gap-8">
            <div className="flex-1">
              <div className="h-64 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
            </div>
            <div className="w-96">
              <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-16 bg-gray-300 dark:bg-gray-700 rounded"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <div className="text-red-600 dark:text-red-400 text-lg font-medium mb-2">
            Error loading course details
          </div>
          <button
            onClick={() => refetch()}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!courseData) return null;

  const { section, modules } = courseData.data;
  const progress = getTotalProgress();

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-indigo-800 dark:from-indigo-800 dark:to-indigo-900 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div
            className={`transform transition-all duration-700 ease-out ${
              isLoaded
                ? "translate-y-0 opacity-100"
                : "-translate-y-4 opacity-0"
            }`}
          >
            <h1 className="text-xl font-semibold bg-gradient-to-r from-white to-indigo-100 bg-clip-text text-transparent">
              {section.name}
            </h1>
            <p className="text-indigo-200 text-sm mt-1">{section.code}</p>
          </div>
          <button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105">
            🔓 Unlock Next Module?
          </button>
        </div>
      </div>

      <div className="flex gap-6 p-6">
        {/* Main Content Area */}
        <div className="flex-1">
          {selectedTopic ? (
            <div
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all duration-700 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              {/* Render Video Player or File Viewer based on topic type */}
              {selectedTopic.type === "Video" ? (
                <VideoPlayer
                  videoId={selectedTopic.file_url}
                  title={selectedTopic.name}
                  onVideoStart={handleVideoStart}
                  onVideoEnd={handleVideoEnd}
                  onProgress={handleVideoProgress}
                />
              ) : (
                <FileViewer
                  fileUrl={selectedTopic.file_url}
                  fileName={selectedTopic.name}
                  onFileAccess={handleFileAccess}
                />
              )}

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedTopic.name}
                  </h2>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock size={14} />
                    <span>Day {selectedTopic.day_count}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                  <span className="flex items-center space-x-1">
                    {getTopicStatusIcon(
                      selectedTopic.student_topic_status,
                      selectedTopic.type
                    )}
                    <span>{selectedTopic.type}</span>
                  </span>
                  <span>Priority: {selectedTopic.priority}</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      selectedTopic.student_topic_status === "completed"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                        : selectedTopic.student_topic_status === "active"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300"
                    }`}
                  >
                    {selectedTopic.student_topic_status === "new"
                      ? "Not Started"
                      : selectedTopic.student_topic_status === "active"
                      ? "In Progress"
                      : selectedTopic.student_topic_status === "completed"
                      ? "Completed"
                      : selectedTopic.student_topic_status}
                  </span>
                </div>

                {/* Topic Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    onClick={() => {
                      // Navigate to previous topic
                      console.log("Previous topic");
                    }}
                  >
                    <ChevronRight size={16} className="rotate-180" />
                    <span>Previous</span>
                  </button>

                  <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedTopic.type === "Video"
                        ? "Watch the video to continue"
                        : "Download or preview the file to continue"}
                    </p>
                  </div>

                  <button
                    className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                    onClick={() => {
                      // Navigate to next topic
                      console.log("Next topic");
                    }}
                  >
                    <span>Next</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center transform transition-all duration-700 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              <div className="text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Select a topic to start learning
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Choose any unlocked topic from the course content to begin your
                journey
              </p>
            </div>
          )}
        </div>

        {/* Course Content Sidebar */}
        <div className="w-96">
          <div
            className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transform transition-all duration-700 ease-out ${
              isLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
            style={{ transitionDelay: "200ms" }}
          >
            {/* Course Content Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Course content
                </h3>
                <button className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300">
                  <ChevronDown size={16} />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    Section {modules.length}
                  </span>
                  <span className="text-gray-600 dark:text-gray-400">
                    {progress.completed}/{progress.total} |{" "}
                    {progress.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress.percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Modules List */}
            <div className="max-h-96 overflow-y-auto">
              {modules.map((module, moduleIndex) => (
                <div
                  key={moduleIndex}
                  className="border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                >
                  {/* Module Header */}
                  <div
                    className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${getModuleStatusColor(
                      module.student_module_status
                    )}`}
                    onClick={() => toggleModule(moduleIndex)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1">
                        {getModuleStatusIcon(module.student_module_status)}
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm leading-tight">
                            {module.name}
                          </h4>
                          <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                            <span>{module.topics.length} topics</span>
                            <span>Priority {module.priority}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {module.student_module_status === "pending" && (
                          <span className="bg-yellow-100 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded text-xs">
                            Pending
                          </span>
                        )}
                        {expandedModules.includes(moduleIndex) ? (
                          <ChevronDown size={16} className="text-gray-400" />
                        ) : (
                          <ChevronRight size={16} className="text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Topics List */}
                  {expandedModules.includes(moduleIndex) && (
                    <div className="bg-gray-50 dark:bg-gray-700/30">
                      {module.topics.map((topic, topicIndex) => (
                        <div
                          key={topicIndex}
                          className={`px-6 py-3 border-l-2 hover:bg-gray-100 dark:hover:bg-gray-600/30 transition-colors cursor-pointer ${
                            canAccessTopic(
                              module.student_module_status,
                              topic.student_topic_status
                            )
                              ? "border-indigo-300 hover:border-indigo-400"
                              : "border-gray-300 cursor-not-allowed opacity-60"
                          } ${
                            selectedTopic?.name === topic.name
                              ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500"
                              : ""
                          }`}
                          onClick={() =>
                            handleTopicClick(
                              topic,
                              module.student_module_status
                            )
                          }
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-8 bg-gray-300 dark:bg-gray-600 rounded flex items-center justify-center overflow-hidden">
                              {topic.type === "Video" ? (
                                <div className="w-3 h-3 bg-white rounded-full flex items-center justify-center">
                                  <Play
                                    size={8}
                                    className="text-gray-600 ml-0.5"
                                  />
                                </div>
                              ) : (
                                <FileText size={12} className="text-gray-500" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium text-gray-900 dark:text-white text-sm leading-tight truncate">
                                {topic.name}
                              </h5>
                              <div className="flex items-center space-x-2 mt-1 text-xs text-gray-500 dark:text-gray-400">
                                <span>Day {topic.day_count}</span>
                                {topic.student_topic_status === "completed" && (
                                  <span className="bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-1 py-0.5 rounded">
                                    Completed
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center space-x-2">
                              {getTopicStatusIcon(
                                topic.student_topic_status,
                                topic.type
                              )}
                              {!canAccessTopic(
                                module.student_module_status,
                                topic.student_topic_status
                              ) && <Lock size={12} className="text-red-400" />}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InternshipDetailsPage;
