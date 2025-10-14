import { useState, useEffect } from "react";
import { Ticket, Calendar, FileText, Paperclip } from "lucide-react";
import { useGetTicketListQuery } from "../../store/api/apiSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

const QueriesPage = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const studentId = user?.id || 7; // Fallback to 7 for testing

  const { data: ticketsData, isLoading: isLoadingTickets } =
    useGetTicketListQuery({ student_id: studentId });

  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Animation trigger
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getAnimationClasses = (
    baseClasses: string,
    animatedClasses: string
  ) => {
    if (prefersReducedMotion) return baseClasses;
    return `${baseClasses} ${animatedClasses}`;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div
        className={`
        bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 py-6
        transform transition-all duration-700 ease-out
        ${isLoaded ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"}
      `}
      >
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
            My Queries
          </h1>
          <p className="text-primary-100">
            View and track all your support tickets
          </p>
        </div>
      </div>

      {/* Tickets Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoadingTickets ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
            <p className="mt-4 text-gray-600">Loading tickets...</p>
          </div>
        ) : ticketsData?.data && ticketsData.data.length > 0 ? (
          <div className="space-y-4">
            {ticketsData.data.map((ticket, index) => (
              <div
                key={ticket.id}
                className={`
                  bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden
                  ${getAnimationClasses(
                    "transition-all duration-300",
                    `hover:shadow-md ${
                      isLoaded
                        ? "translate-y-0 opacity-100"
                        : "translate-y-6 opacity-0"
                    }`
                  )}
                `}
                style={{
                  transitionDelay: prefersReducedMotion
                    ? "0ms"
                    : `${200 + index * 100}ms`,
                }}
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="bg-primary-100 p-2 rounded-lg">
                          <Ticket className="text-primary-700" size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {ticket.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                            {ticket.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Calendar size={14} />
                              <span>
                                {new Date(ticket.created_at).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  }
                                )}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText size={14} />
                            </div>
                            {ticket.attachments.length > 0 && (
                              <div className="flex items-center gap-1">
                                <Paperclip size={14} />
                                <span>
                                  {ticket.attachments.length} attachment(s)
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Section - Status */}
                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          ticket.status === "Open"
                            ? "bg-blue-100 text-blue-700"
                            : ticket.status === "In Progress"
                            ? "bg-yellow-100 text-yellow-700"
                            : ticket.status === "Resolved"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                  </div>

                  {/* Attachments Preview */}
                  {ticket.attachments.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-2">Attachments:</p>
                      <div className="flex flex-wrap gap-2">
                        {ticket.attachments.map((attachment, idx) => (
                          <a
                            key={idx}
                            href={attachment}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-xs text-gray-700 transition-colors"
                          >
                            <Paperclip size={12} />
                            Attachment {idx + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Reply Section */}
                  {ticket.replied_comment && (
                    <div className="pt-4 border-t border-gray-100 bg-green-50 -mx-6 -mb-6 p-6 mt-6">
                      <div className="flex items-start gap-2 mb-2">
                        <div className="bg-green-600 text-white px-2 py-0.5 rounded text-xs font-medium">
                          Reply
                        </div>
                        {ticket.replied_on && (
                          <span className="text-xs text-gray-500">
                            {new Date(ticket.replied_on).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">
                        {ticket.replied_comment}
                      </p>
                      {ticket.reply_attachments.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {ticket.reply_attachments.map((attachment, idx) => (
                            <a
                              key={idx}
                              href={attachment}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1 bg-white hover:bg-gray-50 rounded-md text-xs text-gray-700 transition-colors border border-gray-200"
                            >
                              <Paperclip size={12} />
                              Reply Attachment {idx + 1}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ticket className="text-gray-400" size={32} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Tickets Yet
            </h3>
            <p className="text-gray-600 mb-6">
              You haven't created any support tickets yet. Go to Technical
              Assistance to create your first ticket.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueriesPage;
