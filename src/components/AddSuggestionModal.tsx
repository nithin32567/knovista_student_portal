import { useState, FormEvent, Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useCreateSuggestionMutation } from "../store/api/apiSlice";

interface AddSuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
}

const AddSuggestionModal = ({
  isOpen,
  onClose,
  studentId,
}: AddSuggestionModalProps) => {
  const [suggestion, setSuggestion] = useState("");
  const [internType, setInternType] = useState<string | null>(null);

  const [createSuggestion, { isLoading, error }] =
    useCreateSuggestionMutation();

  // Get intern_type from localStorage or sessionStorage
  useEffect(() => {
    const getInternType = () => {
      // Check localStorage first (for rememberMe users)
      let storedInternType = localStorage.getItem("knovista-intern-type");
      
      // If not found in localStorage, check sessionStorage
      if (!storedInternType) {
        storedInternType = sessionStorage.getItem("knovista-intern-type");
      }
      
      setInternType(storedInternType);
    };

    if (isOpen) {
      getInternType();
    }
  }, [isOpen]);

  // Check if intern_type is "demo" to disable button only
  const isDemoIntern = internType === "demo";
  const isButtonDisabled = isLoading || isDemoIntern;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Check if intern_type is demo
    if (isDemoIntern) {
      toast.error("Suggestions are not available for demo accounts.", {
        duration: 3000,
      });
      return;
    }

    if (!suggestion.trim()) {
      toast.error("Please enter your suggestion", {
        duration: 3000,
      });
      return;
    }

    try {
      const response = await createSuggestion({
        student_id: studentId,
        suggesstion: suggestion, // Note: API uses "suggesstion" (typo in backend)
      }).unwrap();

      if (response.success) {
        // Reset form
        setSuggestion("");
        onClose();

        toast.success("Suggestion submitted successfully!", {
          duration: 3000,
          icon: "✅",
        });
      }
    } catch (err: any) {
      console.error("Failed to create suggestion:", err);
      toast.error(
        err?.data?.message ||
          "Failed to submit suggestion. Please try again.",
        {
          duration: 4000,
        }
      );
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[9999]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-primary-700 to-primary-800 text-white px-4 sm:px-6 py-4 flex items-center justify-between z-10">
                  <Dialog.Title
                    as="h3"
                    className="text-lg sm:text-xl font-bold text-white"
                  >
                    Add Suggestion
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-colors flex-shrink-0"
                    type="button"
                    disabled={isLoading}
                  >
                    <X size={20} className="sm:w-6 sm:h-6" />
                  </button>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="p-4 sm:p-6 max-h-[calc(90vh-120px)] overflow-y-auto"
                >
                  {/* Error Display */}
                  {error && (
                    <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 sm:gap-3">
                      <AlertCircle
                        className="text-red-600 flex-shrink-0 mt-0.5"
                        size={18}
                      />
                      <div className="text-red-800 text-xs sm:text-sm">
                        {(error as any)?.data?.message ||
                          "Failed to submit suggestion"}
                      </div>
                    </div>
                  )}

                  {/* Suggestion */}
                  <div className="mb-6">
                    <label
                      htmlFor="suggestion"
                      className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                    >
                      Your Suggestion <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="suggestion"
                      value={suggestion}
                      onChange={(e) => setSuggestion(e.target.value)}
                      rows={6}
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                      placeholder="Share your thoughts and suggestions to help us improve..."
                      required
                      disabled={isLoading} // Only disabled for loading, NOT for demo
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      We value your feedback! Let us know how we can make your
                      experience better.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 justify-end">
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full sm:w-auto px-4 sm:px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm sm:text-base"
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`w-full sm:w-auto px-4 sm:px-6 py-2 rounded-lg transition-all font-medium text-sm sm:text-base flex items-center justify-center gap-2 ${
                        isDemoIntern
                          ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                          : "bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:from-primary-700 hover:to-primary-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      }`}
                      disabled={isButtonDisabled}
                      title={isDemoIntern ? "Not available for demo accounts" : ""}
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          Submitting...
                        </>
                      ) : (
                        "Submit Suggestion"
                      )}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default AddSuggestionModal;
