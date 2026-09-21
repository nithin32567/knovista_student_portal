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
  Menu,
  X,
  HelpCircle, // New icon for MCQ
} from "lucide-react";
import {
  useGetStudentSectionDetailsQuery,
  useSubmitAssessmentMutation,
  useRequestUnlockNextModuleMutation,
  useCompleteSectionMutation,
} from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import VideoPlayer from "@/components/VideoPlayer";
import FileViewer from "@/components/FileViewer";
import MCQAssessment from "@/components/MCQAssessment"; // Import the new component

const InternshipDetailsPage = () => {
  const { sectionId } = useParams<{ sectionId: string }>();
  const [expandedModules, setExpandedModules] = useState<number[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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

  // Assessment submission mutation
  const [submitAssessment, { isLoading: isSubmittingAssessment }] =
    useSubmitAssessmentMutation();

  // Unlock module mutation
  const [requestUnlockNextModule, { isLoading: isUnlockingModule }] =
    useRequestUnlockNextModuleMutation();

  // Complete section mutation
  const [completeSection, { isLoading: isCompletingSection }] = useCompleteSectionMutation();

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Close sidebar when topic is selected on mobile
  useEffect(() => {
    if (selectedTopic && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [selectedTopic]);

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const sidebar = document.getElementById("course-sidebar");
      const menuButton = document.getElementById("menu-button");

      if (
        isSidebarOpen &&
        sidebar &&
        !sidebar.contains(event.target as Node) &&
        menuButton &&
        !menuButton.contains(event.target as Node)
      ) {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isSidebarOpen]);

  // Restore last viewed topic on component mount
  useEffect(() => {
    if (!courseData || !sectionId) return;

    // Check if we already have a selected topic (e.g., from previous navigation)
    if (selectedTopic) return;

    const storageKey = `internship_progress_${sectionId}`;
    const savedProgress = localStorage.getItem(storageKey);

    if (savedProgress) {
      try {
        const { topicId } = JSON.parse(savedProgress);

        // Find the topic in the modules
        for (const module of courseData.data.modules) {
          const topic = module.topics.find(t => t.topic_id === topicId);

          if (topic && canAccessTopic(module.student_module_status, topic.student_topic_status)) {
            // Auto-expand the module containing this topic
            const moduleIndex = courseData.data.modules.findIndex(m => m.module_id === module.module_id);
            if (moduleIndex !== -1 && !expandedModules.includes(moduleIndex)) {
              setExpandedModules(prev => [...prev, moduleIndex]);
            }

            // Set the selected topic
            setSelectedTopic(topic);
            break;
          }
        }
      } catch (error) {
        console.error("Error restoring last viewed topic:", error);
        // If there's an error, silently fail and let user start from beginning
      }
    }
  }, [courseData, sectionId]);

  const toggleModule = (moduleIndex: number) => {
    setExpandedModules((prev) =>
      prev.includes(moduleIndex)
        ? prev.filter((i) => i !== moduleIndex)
        : [...prev, moduleIndex]
    );
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const getModuleStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Unlock size={14} className="text-green-500 sm:w-4 sm:h-4" />;
      case "pending":
        return (
          <Loader
            size={14}
            className="text-yellow-500 animate-spin sm:w-4 sm:h-4"
          />
        );
      case "completed":
        return (
          <CheckCircle size={14} className="text-blue-500 sm:w-4 sm:h-4" />
        );
      case "new":
      default:
        return <Lock size={14} className="text-red-500 sm:w-4 sm:h-4" />;
    }
  };

  const isCourseActive = (section: { expected_start_date: string | number | Date; expected_end_date: string | number | Date; }) => {
    if (!section?.expected_start_date || !section?.expected_end_date) return false;

    const today = new Date();
    const start = new Date(section.expected_start_date);
    const end = new Date(section.expected_end_date);

    return today >= start && today <= end;
  };

  const getModuleStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "border-green-200 bg-green-50/20";
      case "pending":
        return "border-yellow-200 bg-yellow-50/20";
      case "completed":
        return "border-blue-200 bg-blue-50/20";
      case "new":
      default:
        return "border-red-200 bg-red-50/20";
    }
  };

  const getTopicStatusIcon = (status: string, type: string) => {
    let baseIcon;

    // Choose icon based on type
    switch (type) {
      case "Video":
        baseIcon = <Video size={12} className="sm:w-3.5 sm:h-3.5" />;
        break;
      case "MCQ":
        baseIcon = <HelpCircle size={12} className="sm:w-3.5 sm:h-3.5" />;
        break;
      case "File":
      default:
        baseIcon = <FileText size={12} className="sm:w-3.5 sm:h-3.5" />;
        break;
    }

    switch (status) {
      case "completed":
        return (
          <CheckCircle size={12} className="text-green-500 sm:w-3.5 sm:h-3.5" />
        );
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

      // Save the last viewed topic to localStorage
      if (sectionId && topic.topic_id) {
        const storageKey = `internship_progress_${sectionId}`;
        localStorage.setItem(storageKey, JSON.stringify({
          topicId: topic.topic_id,
          timestamp: new Date().toISOString()
        }));
      }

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

  // const handleVideoProgress = (_progress: number) => {
  //   // Called during video playback with progress percentage
  //   // console.log("Video progress:", progress);
  // };

  const handleFileAccess = () => {
    // Called when file is accessed (preview or download)
    console.log("File accessed");
    // updateTopicStatus({ topicId: selectedTopic.id, status: 'active' });
  };

  // New handlers for MCQ Assessment
  const handleAssessmentStart = () => {
    console.log("Assessment started");
    // updateTopicStatus({ topicId: selectedTopic.id, status: 'active' });
  };

  const handleAssessmentSubmit = async (
    answers: Array<{
      student_id: number;
      student_topic_id: number;
      topic_id: number;
      assessment_id: number;
      answer: string;
      marks: boolean;
    }>
  ) => {
    try {
      console.log("Submitting assessment with answers:", answers);

      const result = await submitAssessment({ answers }).unwrap();

      console.log("Assessment submitted successfully:", result);

      // Refetch course data to update the UI with the latest status
      refetch();
    } catch (error) {
      console.error("Failed to submit assessment:", error);
      // You can add error handling UI here (e.g., show a toast notification)
    }
  };

  const handleAssessmentProgress = (progress: number) => {
    console.log("Assessment progress:", progress);
  };

  // Handler for unlock module request
  const handleUnlockNextModule = async () => {
    if (!courseData || !user?.id) return;

    try {
      // Find the first locked module (module with status "new")
      const nextLockedModule = courseData.data.modules.find(
        (module) => module.student_module_status === "new"
      );

      if (!nextLockedModule) {
        console.log("No locked modules found");
        return;
      }

      const unlockRequest = {
        student_id: user.id,
        program_id: courseData.data.section.batch.program_id,
        section_id: parseInt(sectionId || "0"),
        next_module_id: nextLockedModule.module_id,
      };

      console.log("Requesting unlock for module:", unlockRequest);

      const result = await requestUnlockNextModule(unlockRequest).unwrap();

      console.log("Unlock request submitted successfully:", result);

      // Refetch course data to update the UI
      refetch();
    } catch (error) {
      console.error("Failed to request module unlock:", error);
      // You can add error handling UI here (e.g., show a toast notification)
    }
  };

  // Check if any module has pending unlock request
  const hasPendingUnlockRequest = () => {
    return courseData?.data.modules.some(
      (module) => module.student_module_status === "pending"
    );
  };

  // Add helper function to check if ALL topics in ALL modules are completed
  const areAllTopicsCompleted = () => {
  if (!courseData?.data.modules || courseData.data.modules.length === 0) return false;
  
  return courseData.data.modules.every((module) => {
    // Filter to get only Video topics in this module
    const videoTopics = module.topics.filter((topic: any) => topic.type === "Video");
    
    // If there are no Video topics in this module, consider it "completed"
    if (videoTopics.length === 0) return true;
    
    // Check if all Video topics in this module are completed
    return videoTopics.every((topic: any) => topic.student_topic_status === "completed");
  });
};

  // Add helper function to check if all Video topics in a module are completed
  const isModuleFullyCompleted = (module: any) => {
    // Filter to get only Video topics
    const videoTopics = module.topics.filter((topic: any) => topic.type === "Video");
    
    // If there are no Video topics in the module, return true (nothing to complete)
    if (videoTopics.length === 0) return true;
    
    // Check if all Video topics are completed
    return videoTopics.every((topic: any) => topic.student_topic_status === "completed");
  };

  // Check if unlock button should be disabled
  // Update isUnlockButtonDisabled function
  const isUnlockButtonDisabled = () => {
    if (!courseData?.data.modules || courseData.data.modules.length === 0) return true;
    
    // Find the currently active module
    const activeModule = courseData.data.modules.find(
      (m) => m.student_module_status === "active"
    );
    
    // If there's an active module, check if all its topics are completed
    if (activeModule) {
      const allTopicsCompleted = isModuleFullyCompleted(activeModule);
      
      // Disable button if topics aren't complete OR there's a pending request OR no new modules
      return (
        !allTopicsCompleted ||
        isUnlockingModule ||
        hasPendingUnlockRequest() ||
        !courseData?.data.modules.some((m) => m.student_module_status === "new")
      );
    }
    
    // If no active module, disable the button
    return true;
  };

  // NEW: Handler for complete section
  const handleCompleteSection = async () => {
    if (!courseData || !user?.id || !sectionId) return;

    try {
      const completeRequest = {
        student_id: user.id,
        section_id: parseInt(sectionId),
      };

      console.log("Completing section:", completeRequest);
      
      const result = await completeSection(completeRequest).unwrap();
      console.log("Section completed successfully:", result);
      
      // Refetch course data to update the UI
      refetch();
    } catch (error) {
      console.error("Failed to complete section:", error);
      // Add error handling UI here (e.g., toast notification)
    }
  };




  // Helper function to render the appropriate content based on topic type
  const renderTopicContent = () => {
  if (!selectedTopic) return null;

    const courseActive = courseData?.data?.section
      ? isCourseActive(courseData.data.section)
      : false;

    if (!courseActive) {
      // Course is not active — show locked notice
      return (
        <div className="p-10 text-center bg-gray-50 border rounded-lg">
          <Lock className="w-10 h-10 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Course Not Active
          </h3>
          <p className="text-gray-600">
            This content is unavailable because the course is currently{" "}
            {new Date() < new Date(courseData?.data?.section?.expected_start_date ?? "")
              ? "not yet started."
              : "already ended."}
          </p>
          <p className="text-sm text-gray-500 mt-3">
            Course period:{" "}
           {courseData?.data?.section?.expected_start_date
              ? new Date(courseData.data.section.expected_start_date).toLocaleDateString("en-GB")
              : "N/A"}
            –{" "}
            {courseData?.data?.section?.expected_end_date
              ? new Date(courseData.data.section.expected_end_date).toLocaleDateString("en-GB")
              : "N/A"}
          </p>
        </div>
      );
    }

    // ✅ Course is active — render the normal topic content
    switch (selectedTopic.type) {
      case "Video":
        return (
          <VideoPlayer
            key={`${selectedTopic.student_topic_id}-${selectedTopic.file_url}`}
            videoId={selectedTopic.file_url}
            title={selectedTopic.name}
            onVideoStart={handleVideoStart}
            onVideoEnd={handleVideoEnd}
            // onProgress={handleVideoProgress}
            studentTopicId={selectedTopic.student_topic_id}
            topicStatus={selectedTopic.student_topic_status}
          />
        );

      case "File":
        return (
          <FileViewer
            fileUrl={selectedTopic.file_url}
            fileName={selectedTopic.name}
            onFileAccess={handleFileAccess}
          />
        );

      case "MCQ":
        return (
          <>
            {isSubmittingAssessment && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 flex flex-col items-center">
                  <Loader className="w-8 h-8 text-primary-600 animate-spin mb-3" />
                  <p className="text-gray-900 font-medium">
                    Submitting your assessment...
                  </p>
                </div>
              </div>
            )}
            <MCQAssessment
              assessments={selectedTopic.assessments || []}
              title={selectedTopic.name}
              studentId={user?.id || 0}
              studentTopicId={selectedTopic.student_topic_id}
              topicId={selectedTopic.topic_id}
              topicStatus={selectedTopic.student_topic_status}
              onAssessmentStart={handleAssessmentStart}
              onAssessmentSubmit={handleAssessmentSubmit}
              onProgress={handleAssessmentProgress}
            />
          </>
        );

      default:
        return (
          <div className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Unknown Content Type
            </h3>
            <p className="text-gray-600">
              This content type ({selectedTopic.type}) is not yet supported.
            </p>
          </div>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="animate-pulse p-4 sm:p-6 lg:p-8">
          <div className="h-6 sm:h-8 bg-gray-300 rounded mb-4 w-1/3"></div>
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
            <div className="flex-1">
              <div className="h-48 sm:h-64 bg-gray-300 rounded mb-4"></div>
            </div>
            <div className="w-full lg:w-96">
              <div className="h-6 sm:h-8 bg-gray-300 rounded mb-4"></div>
              <div className="space-y-3 sm:space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-12 sm:h-16 bg-gray-300 rounded"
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
      <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="bg-red-50/20 border border-red-200 rounded-lg p-4 sm:p-6 text-center">
          <AlertCircle className="w-8 h-8 sm:w-12 sm:h-12 text-red-500 mx-auto mb-4" />
          <div className="text-red-600 text-lg font-medium mb-2">
            Error loading internship details
          </div>
          <button
            onClick={() => refetch()}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors text-sm sm:text-base"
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
    <div className="bg-gray-50 min-h-screen transition-colors duration-200">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex items-center justify-between">
          <div
            className={`transform transition-all duration-700 ease-out flex-1 min-w-0 ${
              isLoaded
                ? "translate-y-0 opacity-100"
                : "-translate-y-4 opacity-0"
            }`}
          >
            <h1 className="text-lg sm:text-xl font-semibold bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent truncate">
              {section.name}
            </h1>
            <p className="text-primary-200 text-xs sm:text-sm mt-1">
              {section.batch.name}
            </p>
          </div>

          {/* Mobile menu button */}
          <button
            id="menu-button"
            onClick={toggleSidebar}
            className="lg:hidden ml-4 p-2 rounded-lg bg-primary-600 hover:bg-primary-700 transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>


          {/* Action Buttons Container - NEW */}
            <div className="flex items-center space-x-2 ml-2 sm:ml-4">
              {/* Unlock button */}
            {(!courseData || !courseData.data.modules || courseData.data.modules.length === 0) ? null : (
              (() => {
                const modules = courseData.data.modules;
                const lastModule = modules[modules.length - 1];
                const anyModuleActive = modules.some(m => m.student_module_status === "active");
                const allTopicsComplete = areAllTopicsCompleted();

                if (lastModule.student_module_status === "active") {
                  // Show Complete button enabled
                  return (
                    <button
                      onClick={handleCompleteSection}
                      disabled={!allTopicsComplete || isCompletingSection}
                      className={`flex items-center space-x-1 sm:space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-200 text-xs sm:text-base flex-shrink-0 ${
                        allTopicsComplete && !isCompletingSection 
                          ? 'hover:from-orange-600 hover:to-orange-700 hover:scale-105 cursor-pointer' 
                          : 'opacity-50 cursor-not-allowed'
                      }`}
                    >
                      {isCompletingSection ? (
                        <>
                          <Loader className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                          <span className="hidden sm:inline">Completing...</span>
                          <span className="sm:hidden">...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">Complete Section</span>
                          <span className="sm:hidden">Complete</span>
                        </>
                      )}
                    </button>
                  );
                } else if (!anyModuleActive) {
                  // Show Complete button disabled
                  return (
                    <button
                      onClick={handleCompleteSection}
                      disabled={true}
                      className="flex items-center space-x-1 sm:space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium opacity-50 cursor-not-allowed flex-shrink-0"
                    >
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Complete Section</span>
                      <span className="sm:hidden">Complete</span>
                    </button>
                  );
                } else {
                  // Show Unlock button (enabled or disabled by existing logic)
                  return (
                    <button
                      onClick={handleUnlockNextModule}
                      disabled={isUnlockButtonDisabled()}
                      className="flex items-center space-x-1 sm:space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 text-xs sm:text-base ml-2 sm:ml-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex-shrink-0"
                    >
                      {isUnlockingModule ? (
                        <>
                          <Loader className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                          <span className="hidden sm:inline">Requesting...</span>
                          <span className="sm:hidden">...</span>
                        </>
                      ) : hasPendingUnlockRequest() ? (
                        <>
                          <Loader className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 animate-spin" />
                          <span className="hidden sm:inline">Unlock Pending</span>
                          <span className="sm:hidden">Pending</span>
                        </>
                      ) : (
                        <>
                          <span>🔓</span>
                          <span className="hidden sm:inline">Unlock Next Module?</span>
                          <span className="sm:hidden">Unlock</span>
                        </>
                      )}
                    </button>
                  );
                }
              })()
            )}

          </div>
        </div>
      </div>

      <div className="flex relative">
        {/* Main Content Area */}
        <div className="flex-1 p-4 sm:p-6 lg:pr-0">
          {selectedTopic ? (
            <div
              className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transform transition-all duration-700 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              {/* Render appropriate content based on topic type */}
              {renderTopicContent()}

              {/* Topic Information Footer - only show for non-MCQ types since MCQ handles its own UI */}
              {selectedTopic.type !== "MCQ" && (
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900 pr-2">
                      {selectedTopic.name}
                    </h2>
                    <div className="flex items-center space-x-2 text-sm text-gray-600 flex-shrink-0">
                      <Clock size={14} />
                      <span>Day {selectedTopic.day_count}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm text-gray-600 mb-4">
                    <span className="flex items-center space-x-1">
                      {getTopicStatusIcon(
                        selectedTopic.student_topic_status,
                        selectedTopic.type
                      )}
                    </span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        selectedTopic.student_topic_status === "completed"
                          ? "bg-green-100 text-green-700/20"
                          : selectedTopic.student_topic_status === "active"
                          ? "bg-blue-100 text-blue-700/20"
                          : "bg-gray-100 text-gray-700/20"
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
                </div>
              )}
            </div>
          ) : (
            <div
              className={`bg-white rounded-xl shadow-sm border border-gray-200 p-8 sm:p-12 text-center transform transition-all duration-700 ease-out ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              <div className="text-4xl sm:text-6xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Select a topic to start learning
              </h3>
              <p className="text-gray-600">
                Choose any unlocked topic from the internship content to begin
                your journey
              </p>
            </div>
          )}
        </div>

        {/* Mobile backdrop - only show on mobile when sidebar is open */}
        {isSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Course Content Sidebar */}
        <div
          className={`
          fixed lg:relative top-[24px] right-0 h-full lg:h-auto w-full sm:w-96 lg:w-96 z-50 lg:z-auto
          transform transition-transform duration-300 ease-in-out lg:transform-none
          ${
            isSidebarOpen
              ? "translate-x-0"
              : "translate-x-full lg:translate-x-0"
          }
        `}
        >
          <div
            id="course-sidebar"
            className={`
              h-full lg:h-auto bg-white rounded-none lg:rounded-xl shadow-lg lg:shadow-sm 
              border-l lg:border border-gray-200 overflow-hidden z-50 lg:z-auto
              transform transition-all duration-700 ease-out lg:m-6 lg:mt-0
              ${
                isLoaded
                  ? "translate-y-0 opacity-100"
                  : "translate-y-8 opacity-0"
              }
            `}
            style={{ transitionDelay: "200ms" }}
          >
            {/* Internship Content Header */}
            <div className="p-4 border-b border-gray-200 lg:sticky lg:top-0 bg-white z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">
                  Internship content
                </h3>
                <div className="flex items-center space-x-2">
                  <button className="text-primary-600 hover:text-primary-700 hidden lg:block">
                    <ChevronDown size={16} />
                  </button>
                  <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-1 text-gray-500 hover:text-gray-700"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    Section {modules.length}
                  </span>
                  <span className="text-gray-600">
                    {progress.completed}/{progress.total} |{" "}
                    {progress.percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-primary-500 to-secondary-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress.percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Modules List */}
            <div className="h-full max-h-[80vh] lg:max-h-96 overflow-y-auto">
              {modules.map((module, moduleIndex) => (
                <div
                  key={moduleIndex}
                  className="border-b border-gray-100 last:border-b-0"
                >
                  {/* Module Header */}
                  <div
                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${getModuleStatusColor(
                      module.student_module_status
                    )}`}
                    onClick={() => toggleModule(moduleIndex)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        {getModuleStatusIcon(module.student_module_status)}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-gray-900 text-sm leading-tight truncate">
                            {module.name}
                          </h4>
                          <div className="flex items-center space-x-2 sm:space-x-4 mt-1 text-xs text-gray-500">
                            <span>{module.topics.length} topics</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {module.student_module_status === "pending" && (
                          <span className="bg-yellow-100/20 text-yellow-700 px-2 py-1 rounded text-xs hidden sm:inline">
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
                  <div className="bg-gray-50/30">
                    {module.topics.map((topic, topicIndex) => {
                      const courseActive = isCourseActive(courseData.data.section);
                      const topicAccessible = canAccessTopic(
                        module.student_module_status,
                        topic.student_topic_status
                      );

                      // Allow click only if both course is active and topic accessible
                      const isClickable = courseActive && topicAccessible;

                      return (
                        <div
                          key={topicIndex}
                          className={`px-3 sm:px-4 py-3 border-l-2 hover:bg-gray-100/50 transition-all duration-200 ${
                            isClickable
                              ? "cursor-pointer border-primary-300 hover:border-primary-400"
                              : "cursor-not-allowed border-gray-300 opacity-60"
                          } ${
                            selectedTopic?.name === topic.name
                              ? "bg-primary-50/30 border-primary-500"
                              : ""
                          }`}
                          onClick={() => {
                            if (isClickable) {
                              handleTopicClick(topic, module.student_module_status);
                            }
                          }}
                        >
                          {/* Debug info if needed */}

                          <div className="flex items-start space-x-3">
                            {/* 16:9 Thumbnail */}
                            <div className="relative w-20 h-12 sm:w-24 sm:h-14 bg-gray-300 rounded-md overflow-hidden flex-shrink-0 group">
                              {topic.cover_image ? (
                                <>
                                  <img
                                    src={topic.cover_image}
                                    alt={topic.name}
                                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                                </>
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
                                  {topic.type === "Video" ? (
                                    <Video className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500" />
                                  ) : topic.type === "MCQ" ? (
                                    <HelpCircle className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500" />
                                  ) : (
                                    <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500" />
                                  )}
                                </div>
                              )}

                              {/* Type badge */}
                              <div className="absolute bottom-1 right-1 bg-black/70 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center space-x-1">
                                {topic.type === "Video" ? (
                                  <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white fill-white" />
                                ) : topic.type === "MCQ" ? (
                                  <HelpCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                                ) : (
                                  <FileText className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                                )}
                              </div>

                              {/* Locked overlay */}
                              {!isClickable && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                  <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                </div>
                              )}
                            </div>

                            {/* Topic info */}
                            <div className="flex-1 min-w-0">
                              <h5 className="font-medium text-gray-900 text-sm leading-tight line-clamp-2 mb-1">
                                {topic.name}
                              </h5>
                              <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                                <span className="flex items-center space-x-1">
                                  <Clock size={12} className="flex-shrink-0" />
                                  <span>Day {topic.day_count}</span>
                                </span>
                                {topic.type === "MCQ" && topic.assessments && (
                                  <span className="bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium">
                                    {topic.assessments.length} Q's
                                  </span>
                                )}
                                {topic.student_topic_status === "completed" && (
                                  <span className="flex items-center space-x-1 bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">
                                    <CheckCircle size={12} />
                                    <span className="hidden sm:inline">Done</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Status indicator */}
                            <div className="flex-shrink-0 mt-1">
                              {getTopicStatusIcon(topic.student_topic_status, topic.type)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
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
