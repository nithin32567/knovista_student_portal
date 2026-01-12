import { FormEvent, Fragment, useEffect, useMemo, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { AlertCircle, Calendar, Clock, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  useCreateProgramExtensionMutation,
  useGetStudentSectionsQuery,
} from "../store/api/apiSlice";

interface RequestExtensionModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
}

interface InternshipOption {
  batchId: number;
  batchName: string;
  sectionName: string;
  expectedStartDate: string | null;
  expectedEndDate: string | null;
  status: string;
}

const RequestExtensionModal = ({
  isOpen,
  onClose,
  studentId,
}: RequestExtensionModalProps) => {
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [internType, setInternType] = useState<string | null>(null);

  const {
    data: sectionsData,
    isLoading: isLoadingSections,
    isFetching: isFetchingSections,
    error: sectionsError,
    refetch: refetchSections,
  } = useGetStudentSectionsQuery({ student_id: studentId }, { skip: !isOpen });

  const [createProgramExtension, { isLoading: isSubmitting, error }] =
    useCreateProgramExtensionMutation();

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
      console.log("Intern type from storage:", storedInternType);
    };

    if (isOpen) {
      getInternType();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedBatchId(null);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (selectedBatchId !== null) {
      return;
    }

    const options = sectionsData?.data ?? [];
    for (const section of options) {
      if (section?.batch?.id) {
        setSelectedBatchId(section.batch.id);
        break;
      }
    }
  }, [isOpen, sectionsData, selectedBatchId]);

  // Check if intern_type is "demo" to disable button only
  const isDemoIntern = internType === "demo";
  const isButtonDisabled = isSubmitting || isDemoIntern;

  const internshipOptions = useMemo(() => {
    const sections = sectionsData?.data ?? [];
    const uniqueByBatch = new Map<number, InternshipOption>();

    sections.forEach((section) => {
      const batchId = section?.batch?.id;
      if (!batchId || uniqueByBatch.has(batchId)) {
        return;
      }

      uniqueByBatch.set(batchId, {
        batchId,
        batchName: section.batch.name,
        sectionName: section.section_name,
        expectedStartDate: section.expected_start_date,
        expectedEndDate: section.expected_end_date,
        status: section.student_section_status,
      });
    });

    return Array.from(uniqueByBatch.values());
  }, [sectionsData]);

  const selectedOption = useMemo(() => {
    if (selectedBatchId === null) return null;
    return (
      internshipOptions.find((option) => option.batchId === selectedBatchId) ||
      null
    );
  }, [selectedBatchId, internshipOptions]);

  const formatDate = (value: string | null) => {
    if (!value) return "Not available";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Check if intern_type is demo
    if (isDemoIntern) {
      toast.error("Extension requests are not available for demo accounts.", {
        duration: 3000,
      });
      return;
    }

    if (selectedBatchId === null) {
      toast.error("Please choose an internship batch to request an extension.", {
        duration: 3500,
      });
      return;
    }

    const today = new Date();
    const expectedEnd = selectedOption?.expectedEndDate
      ? new Date(selectedOption.expectedEndDate)
      : null;

    if (!expectedEnd) {
      toast.error("Expected end date is missing for the selected batch.", {
        duration: 3500,
      });
      return;
    }

    if (today <= expectedEnd) {
      toast.error("You can request an extension only after the internship end date.", {
        duration: 4000,
      });
      return;
    }

    try {
      const response = await createProgramExtension({
        batch_id: selectedBatchId,
      }).unwrap();

      if (response.success) {
        toast.success("Extension request submitted successfully!", {
          duration: 3500,
          icon: "✅",
        });

        //  Optional: close modal slightly after showing toast
        setTimeout(() => onClose(), 500);
      } else {
        toast.error("Something went wrong. Please try again.", {
          duration: 4000,
        });
      }
    } catch (submitError: any) {
      console.error("Failed to create program extension:", submitError);
      toast.error(
        submitError?.data?.message ||
          "Failed to submit extension request. Please try again.",
        { duration: 4000 }
      );
    }
  };

  const renderErrorMessage = () => {
    if (!sectionsError) {
      return null;
    }

    const message =
      (sectionsError as any)?.data?.message ||
      (sectionsError as any)?.error ||
      "Unable to load your internship batches. Please try again.";

    return (
      <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
        <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
        <div>
          <p>{message}</p>
          <button
            type="button"
            onClick={() => refetchSections()}
            className="mt-2 rounded border border-red-200 px-3 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      </div>
    );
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
          <div className="fixed inset-0 bg-black/50" />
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
                <div className="sticky top-0 flex items-center justify-between bg-gradient-to-r from-primary-700 to-primary-800 px-5 py-4 text-white">
                  <Dialog.Title
                    as="h3"
                    className="text-white text-lg font-semibold sm:text-xl"
                  >
                    Request Internship Extension
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full p-1 text-white transition-colors hover:bg-white/15"
                    disabled={isSubmitting}
                  >
                    <X size={20} className="sm:h-6 sm:w-6" />
                  </button>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="max-h-[calc(90vh-120px)] overflow-y-auto p-5 sm:p-6"
                >
                  {renderErrorMessage()}

                  {error && (
                    <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                      <p>
                        {(error as any)?.data?.message ||
                          "Failed to submit extension request. Please try again."}
                      </p>
                    </div>
                  )}

                  <div className="mb-6">
                    <label
                      htmlFor="batch"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Internship batch
                      <span className="text-red-500"> *</span>
                    </label>

                    <div className="relative">
                      <select
                        id="batch"
                        value={selectedBatchId ?? ""}
                        onChange={(event) => {
                          const value = event.target.value;
                          setSelectedBatchId(
                            value ? Number.parseInt(value, 10) : null
                          );
                        }}
                        disabled={
                          isLoadingSections ||
                          isFetchingSections ||
                          internshipOptions.length === 0 ||
                          isSubmitting
                        }
                        className="w-full appearance-none rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 shadow-sm transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:cursor-not-allowed disabled:bg-gray-100"
                      >
                        {isLoadingSections || isFetchingSections ? (
                          <option value="">
                            Loading internship batches...
                          </option>
                        ) : internshipOptions.length > 0 ? (
                          <>
                            {internshipOptions.map((option) => (
                              <option
                                key={option.batchId}
                                value={option.batchId}
                              >
                                {option.sectionName} • {option.batchName}
                              </option>
                            ))}
                          </>
                        ) : (
                          <option value="">
                            No internship batches available for extension
                          </option>
                        )}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                        <svg
                          className="h-5 w-5"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 12a1 1 0 01-.707-.293l-4-4a1 1 0 011.414-1.414L10 9.586l3.293-3.293a1 1 0 011.414 1.414l-4 4A1 1 0 0110 12z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      Choose the internship batch that you would like to extend.
                    </p>
                  </div>

                  {selectedOption && (
                    <div className="mb-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            Selected batch
                          </p>
                          <p className="text-base font-semibold text-gray-900">
                            {selectedOption.sectionName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {selectedOption.batchName}
                          </p>
                        </div>
                        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-700">
                          {selectedOption.status || "Active"}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4 text-primary-600" />
                          <span>
                            Expected start:{" "}
                            <strong className="font-medium text-gray-800">
                              {formatDate(selectedOption.expectedStartDate)}
                            </strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4 text-primary-600" />
                          <span>
                            Expected end:{" "}
                            <strong className="font-medium text-gray-800">
                              {formatDate(selectedOption.expectedEndDate)}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all sm:w-auto ${
                        isDemoIntern
                          ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                          : "bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:from-primary-700 hover:to-primary-800 disabled:cursor-not-allowed disabled:opacity-60"
                      }`}
                      disabled={isButtonDisabled || selectedBatchId === null || internshipOptions.length === 0}
                      title={isDemoIntern ? "Not available for demo accounts" : ""}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          Submitting...
                        </>
                      ) : (
                        "Submit Extension Request"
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

export default RequestExtensionModal;
