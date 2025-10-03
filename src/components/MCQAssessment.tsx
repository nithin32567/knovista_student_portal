import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  ChevronRight,
  Send,
  XCircle,
  Eye,
} from "lucide-react";
import { useGetAssessmentAnswersQuery } from "@/store/api/apiSlice";

interface Assessment {
  id: number;
  question: string;
  options: string; // JSON string containing options
  answer: string; // JSON string containing correct answer
  priority: number;
  status: number;
}

interface AssessmentAnswer {
  student_id: number;
  student_topic_id: number;
  topic_id: number;
  assessment_id: number;
  answer: string;
  marks: boolean;
}

interface MCQAssessmentProps {
  assessments: Assessment[];
  title: string;
  studentId: number;
  studentTopicId: number;
  topicId: number;
  topicStatus: string; // "new", "active", or "completed"
  onAssessmentStart?: () => void;
  onAssessmentSubmit?: (answers: AssessmentAnswer[]) => void;
  onProgress?: (progress: number) => void;
}

const MCQAssessment: React.FC<MCQAssessmentProps> = ({
  assessments,
  title,
  studentId,
  studentTopicId,
  topicId,
  topicStatus,
  onAssessmentStart,
  onAssessmentSubmit,
  onProgress,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isStarted, setIsStarted] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isStarted && !isSubmitted) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isStarted, isSubmitted]);

  // Progress tracking
  useEffect(() => {
    const answeredCount = Object.keys(userAnswers).length;
    const progress = (answeredCount / assessments.length) * 100;
    onProgress?.(progress);
  }, [userAnswers, assessments.length, onProgress]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const parseOptions = (optionsString: string) => {
    try {
      return JSON.parse(optionsString);
    } catch {
      return {};
    }
  };

  const parseAnswer = (answerString: string) => {
    try {
      const parsed = JSON.parse(answerString);
      // Return the first answer value (e.g., "DD" from {"Answer1": "DD"})
      return Object.values(parsed)[0] as string;
    } catch {
      return "";
    }
  };

  const handleStartAssessment = () => {
    setIsStarted(true);
    setCurrentQuestionIndex(0);
    onAssessmentStart?.();
  };

  const handleAnswerSelect = (questionId: number, selectedOption: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: selectedOption,
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < assessments.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmitAssessment = () => {
    // Convert userAnswers to the format expected by the API
    const formattedAnswers: AssessmentAnswer[] = assessments.map(
      (assessment) => {
        const userAnswer = userAnswers[assessment.id] || "";
        const correctAnswer = parseAnswer(assessment.answer);

        return {
          student_id: studentId,
          student_topic_id: studentTopicId,
          topic_id: topicId,
          assessment_id: assessment.id,
          answer: userAnswer,
          marks: userAnswer === correctAnswer,
        };
      }
    );

    setIsSubmitted(true);
    onAssessmentSubmit?.(formattedAnswers);
  };

  const getAnsweredCount = () => Object.keys(userAnswers).length;
  const getProgressPercentage = () =>
    (getAnsweredCount() / assessments.length) * 100;

  // Fetch assessment answers if topic is completed
  const {
    data: assessmentAnswersData,
    isLoading: isLoadingAnswers,
  } = useGetAssessmentAnswersQuery(
    { student_id: studentId, topic_id: topicId },
    { skip: topicStatus !== "completed" }
  );

  const [showAnswers, setShowAnswers] = useState(false);

  // Pre-start screen
  if (!isStarted) {
    // If already completed, show completion message with option to view answers
    if (topicStatus === "completed") {
      // If showing answers, display them
      if (showAnswers && assessmentAnswersData?.data) {
        // Deduplicate answers based on assessment_id
        const uniqueAnswers = assessmentAnswersData.data.reduce((acc, current) => {
          const exists = acc.find(item => item.assessment_id === current.assessment_id);
          if (!exists) {
            acc.push(current);
          }
          return acc;
        }, [] as typeof assessmentAnswersData.data);

        const answers = uniqueAnswers;
        console.log("Assessment Answers Data:", answers);
        console.log("Number of answers:", answers.length);
        const correctCount = answers.filter((a) => a.marks === 1).length;
        const totalQuestions = answers.length;
        const percentage = Math.round((correctCount / totalQuestions) * 100);

        return (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-6 sm:p-8">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Assessment Results
                </h2>

                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Your attempted answers
                </p>

                {/* Score Summary */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {correctCount}/{totalQuestions}
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Correct
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {percentage}%
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Score
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {totalQuestions}
                      </div>
                      <div className="text-gray-600 dark:text-gray-400">
                        Questions
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowAnswers(false)}
                  className="mb-6 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
                >
                  ← Back to summary
                </button>
              </div>

              {/* Questions and Answers */}
              <div className="space-y-6">
                {answers.map((answer, index) => {
                  const options = parseOptions(answer.options);
                  const isCorrect = answer.marks === 1;

                  return (
                    <div
                      key={answer.assessment_id}
                      className={`border-2 rounded-lg p-4 ${
                        isCorrect
                          ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
                          : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
                      }`}
                    >
                      {/* Question */}
                      <div className="flex items-start space-x-3 mb-4">
                        <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white leading-relaxed">
                            {answer.question}
                          </h3>
                        </div>
                        {isCorrect ? (
                          <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />
                        )}
                      </div>

                      {/* Options */}
                      <div className="space-y-2 ml-11">
                        {Object.entries(options).map(([key, value]) => {
                          const optionValue = value as string;
                          const isStudentAnswer = optionValue === answer.answer;

                          return (
                            <div
                              key={key}
                              className={`p-3 rounded-lg border ${
                                isStudentAnswer && isCorrect
                                  ? "border-green-400 bg-green-100 dark:border-green-600 dark:bg-green-900/30"
                                  : isStudentAnswer && !isCorrect
                                  ? "border-red-400 bg-red-100 dark:border-red-600 dark:bg-red-900/30"
                                  : "border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <span className="font-medium text-gray-900 dark:text-white">
                                    {key}:
                                  </span>
                                  <span className="text-gray-700 dark:text-gray-300">
                                    {optionValue}
                                  </span>
                                </div>
                                {isStudentAnswer && (
                                  <span
                                    className={`text-xs font-medium px-2 py-1 rounded ${
                                      isCorrect
                                        ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200"
                                        : "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                                    }`}
                                  >
                                    Your answer
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Show result message */}
                      <div className="mt-4 ml-11">
                        {isCorrect ? (
                          <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                            ✓ Correct answer!
                          </p>
                        ) : (
                          <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                            ✗ Incorrect. Your answer: {answer.answer}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      // Deduplicate answers for stats calculation
      const deduplicatedAnswers = assessmentAnswersData?.data
        ? assessmentAnswersData.data.reduce((acc, current) => {
            const exists = acc.find(item => item.assessment_id === current.assessment_id);
            if (!exists) {
              acc.push(current);
            }
            return acc;
          }, [] as typeof assessmentAnswersData.data)
        : [];

      // Calculate stats from deduplicated answers
      const attemptedCount = deduplicatedAnswers.length || 0;
      const correctAnswersCount = deduplicatedAnswers.filter((a) => a.marks === 1).length || 0;

      return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 sm:p-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Assessment Completed
              </h2>

              <p className="text-gray-600 dark:text-gray-400 mb-6">
                You have already completed this assessment. It cannot be
                retaken.
              </p>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {attemptedCount > 0 ? attemptedCount : assessments.length}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Questions Attempted
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {attemptedCount > 0 ? correctAnswersCount : "-"}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Correct
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {attemptedCount > 0 ? `${Math.round((correctAnswersCount / attemptedCount) * 100)}%` : "-"}
                    </div>
                    <div className="text-gray-600 dark:text-gray-400">
                      Score
                    </div>
                  </div>
                </div>
              </div>

              {/* Button to view answers */}
              <button
                onClick={() => setShowAnswers(true)}
                disabled={isLoadingAnswers}
                className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 shadow-lg flex items-center space-x-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Eye className="w-5 h-5" />
                <span>
                  {isLoadingAnswers ? "Loading..." : "View My Answers"}
                </span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 sm:p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Assessment Ready
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mb-6">{title}</p>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {assessments.length}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Questions
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    Multiple Choice
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Question Type
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    No Time Limit
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Duration
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400 mb-8">
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>You can navigate between questions</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Your progress is automatically saved</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <AlertCircle className="w-4 h-4 text-yellow-500" />
                <span>Make sure to submit when finished</span>
              </div>
            </div>

            <button
              onClick={handleStartAssessment}
              className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 shadow-lg"
            >
              Start Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Post-submission screen - fetch and show answers immediately
  if (isSubmitted) {
    // Fetch assessment answers after submission
    const {
      data: submittedAnswersData,
      isLoading: isLoadingSubmittedAnswers,
    } = useGetAssessmentAnswersQuery(
      { student_id: studentId, topic_id: topicId },
      { skip: false } // Always fetch after submission
    );

    // Show loading state while fetching
    if (isLoadingSubmittedAnswers || !submittedAnswersData?.data) {
      return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 sm:p-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Assessment Submitted!
              </h2>

              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Loading your results...
              </p>

              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Deduplicate submitted answers
    const uniqueSubmittedAnswers = submittedAnswersData.data.reduce((acc, current) => {
      const exists = acc.find(item => item.assessment_id === current.assessment_id);
      if (!exists) {
        acc.push(current);
      }
      return acc;
    }, [] as typeof submittedAnswersData.data);

    const answers = uniqueSubmittedAnswers;
    const correctCount = answers.filter((a) => a.marks === 1).length;
    const totalQuestions = answers.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    // Show the results with answers
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Assessment Submitted!
            </h2>

            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Here are your results
            </p>

            {/* Score Summary */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {correctCount}/{totalQuestions}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Correct
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {percentage}%
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Score
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {formatTime(timeElapsed)}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Time Taken
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {totalQuestions}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Questions
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Questions and Answers */}
          <div className="space-y-6">
            {answers.map((answer, index) => {
              const options = parseOptions(answer.options);
              const isCorrect = answer.marks === 1;

              return (
                <div
                  key={answer.assessment_id}
                  className={`border-2 rounded-lg p-4 ${
                    isCorrect
                      ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20"
                      : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20"
                  }`}
                >
                  {/* Question */}
                  <div className="flex items-start space-x-3 mb-4">
                    <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                        {index + 1}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white leading-relaxed">
                        {answer.question}
                      </h3>
                    </div>
                    {isCorrect ? (
                      <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />
                    )}
                  </div>

                  {/* Options */}
                  <div className="space-y-2 ml-11">
                    {Object.entries(options).map(([key, value]) => {
                      const optionValue = value as string;
                      const isStudentAnswer = optionValue === answer.answer;

                      return (
                        <div
                          key={key}
                          className={`p-3 rounded-lg border ${
                            isStudentAnswer && isCorrect
                              ? "border-green-400 bg-green-100 dark:border-green-600 dark:bg-green-900/30"
                              : isStudentAnswer && !isCorrect
                              ? "border-red-400 bg-red-100 dark:border-red-600 dark:bg-red-900/30"
                              : "border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium text-gray-900 dark:text-white">
                                {key}:
                              </span>
                              <span className="text-gray-700 dark:text-gray-300">
                                {optionValue}
                              </span>
                            </div>
                            {isStudentAnswer && (
                              <span
                                className={`text-xs font-medium px-2 py-1 rounded ${
                                  isCorrect
                                    ? "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200"
                                    : "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                                }`}
                              >
                                Your answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Show result message */}
                  <div className="mt-4 ml-11">
                    {isCorrect ? (
                      <p className="text-sm text-green-700 dark:text-green-300 font-medium">
                        ✓ Correct answer!
                      </p>
                    ) : (
                      <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                        ✗ Incorrect. Your answer: {answer.answer}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = assessments[currentQuestionIndex];
  const options = parseOptions(currentQuestion.options);
  const selectedAnswer = userAnswers[currentQuestion.id];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Assessment Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-semibold">
            Assessment in Progress
          </h2>
          <div className="flex items-center space-x-2 text-sm">
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeElapsed)}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>
              Question {currentQuestionIndex + 1} of {assessments.length}
            </span>
            <span>
              {getAnsweredCount()}/{assessments.length} answered
            </span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className="bg-white h-2 rounded-full transition-all duration-300"
              style={{
                width: `${
                  ((currentQuestionIndex + 1) / assessments.length) * 100
                }%`,
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question Content */}
      <div className="p-4 sm:p-6">
        <div className="mb-6">
          <div className="flex items-start space-x-3 mb-4">
            <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                {currentQuestionIndex + 1}
              </span>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white leading-relaxed">
                {currentQuestion.question}
              </h3>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-8">
          {Object.entries(options).map(([key, value]) => (
            <label
              key={key}
              className={`
                block p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
                ${
                  selectedAnswer === value
                    ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }
              `}
            >
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={value as string}
                  checked={selectedAnswer === value}
                  onChange={(e) =>
                    handleAnswerSelect(currentQuestion.id, e.target.value)
                  }
                  className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="text-gray-900 dark:text-white font-medium">
                  {key}:
                </span>
                <span className="text-gray-700 dark:text-gray-300 flex-1">
                  {value as string}
                </span>
              </div>
            </label>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handlePrevQuestion}
            disabled={currentQuestionIndex === 0}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-3">
            {currentQuestionIndex === assessments.length - 1 ? (
              <button
                onClick={handleSubmitAssessment}
                disabled={getAnsweredCount() === 0}
                className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                <span>Submit Assessment</span>
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Question Navigation Pills */}
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            Quick Navigation:
          </div>
          <div className="flex flex-wrap gap-2">
            {assessments.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`
                  w-8 h-8 rounded-full text-xs font-medium transition-all duration-200
                  ${
                    index === currentQuestionIndex
                      ? "bg-primary-600 text-white"
                      : userAnswers[assessments[index].id]
                      ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }
                `}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MCQAssessment;
