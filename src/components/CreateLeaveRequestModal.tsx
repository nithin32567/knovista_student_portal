import { useState, useRef, FormEvent, Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Upload, FileIcon, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import {
  useCreateLeaveRequestMutation,
  useGetLeaveReasonsQuery,
} from "../store/api/apiSlice";

interface CreateLeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
}

const CreateLeaveRequestModal = ({
  isOpen,
  onClose,
  studentId,
}: CreateLeaveRequestModalProps) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reasonId, setReasonId] = useState("");
  const [description, setDescription] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [noOfDays, setNoOfDays] = useState(1);
  const [internType, setInternType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: reasonsData } = useGetLeaveReasonsQuery();
  const [createLeaveRequest, { isLoading, error }] =
    useCreateLeaveRequestMutation();

  const [proofError, setProofError] = useState<string>("");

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

    getInternType();
  }, [isOpen]); // Re-check when modal opens

  const closeModal = () => {
    setStartDate("");
        setEndDate("");
        setReasonId("");
        setDescription("");
        setProof(null);
        setNoOfDays(1);
        setProofError("")
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        onClose();
  }

  // Calculate number of days when dates change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setNoOfDays(diffDays);
    }
  }, [startDate, endDate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      setProofError("");
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size should not exceed 5MB", {
          duration: 3000,
        });
        return;
      }
      setProof(file);
    }
  };

  const removeFile = () => {
    setProof(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getToday = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const todayStr = getToday();

  // Check if intern_type is "demo" to disable button only
  const isDemoIntern = internType === "demo";
  const isButtonDisabled = isLoading || isDemoIntern;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Check if intern_type is demo
    if (isDemoIntern) {
      toast.error("Leave requests are not available for demo accounts.", {
        duration: 3000,
      });
      return;
    }

    if (!startDate || !endDate || !reasonId || !description.trim() || !proof) {
      if (!proof) {
        setProofError("Proof is required.");
      }
      toast.error("Please fill in all required fields", {
        duration: 3000,
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("student_id", studentId.toString());
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);
      formData.append("no_of_days", noOfDays.toString());
      formData.append("reason_id", reasonId);
      formData.append("description", description);

      if (proof) {
        formData.append("proof", proof);
      }

      const response = await createLeaveRequest(formData).unwrap();

      if (response.success) {
        // Reset form
        setStartDate("");
        setEndDate("");
        setReasonId("");
        setDescription("");
        setProof(null);
        setNoOfDays(1);
        setProofError("");
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        onClose();

        toast.success("Leave request created successfully!", {
          duration: 3000,
          icon: "✅",
        });
      }
    } catch (err: any) {
      console.error("Failed to create leave request:", err);
      toast.error(
        err?.data?.message ||
          "Failed to create leave request. Please try again.",
        {
          duration: 4000,
        }
      );
    }
  };


  const isPastDate = (date: string) => {
    return !!date && date < todayStr;
  };

  const handleStartDateChange = (value: string) => {

    if (isPastDate(value)) {
      setStartDate("");
      return;
    }

    setStartDate(value);

    if (endDate && endDate < value) {
      setEndDate("");
    }
  };

  const handleEndDateChange = (value: string) => {

    if (isPastDate(value)) {
      setEndDate("");
      return;
    }

    if (startDate && value < startDate) {
      setEndDate("");
      return;
    }

    setEndDate(value);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[9999]" onClose={closeModal}>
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
                    Request Leave
                  </Dialog.Title>
                  <button
                    onClick={closeModal}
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
                          "Failed to create leave request"}
                      </div>
                    </div>
                  )}

                  {/* Date Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label
                        htmlFor="startDate"
                        className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                      >
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => handleStartDateChange(e.target.value)}
                        className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        required
                        disabled={isLoading}
                        min={todayStr}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="endDate"
                        className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                      >
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        id="endDate"
                        value={endDate}
                        onChange={(e) => handleEndDateChange(e.target.value)}
                        min={startDate || todayStr}
                        className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {/* Number of Days */}
                  <div className="mb-4">
                    <label
                      htmlFor="noOfDays"
                      className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                    >
                      Number of Days
                    </label>
                    <input
                      type="number"
                      id="noOfDays"
                      value={noOfDays}
                      readOnly
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg bg-gray-50 outline-none"
                    />
                  </div>

                  {/* Reason */}
                  <div className="mb-4">
                    <label
                      htmlFor="reason"
                      className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                    >
                      Reason <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="reason"
                      value={reasonId}
                      onChange={(e) => setReasonId(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      required
                      disabled={isLoading} // Only disabled for loading, NOT for demo
                    >
                      <option value="">Select a reason</option>
                      {reasonsData?.data.map((reason) => (
                        <option key={reason.id} value={reason.id}>
                          {reason.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Description */}
                  <div className="mb-4">
                    <label
                      htmlFor="description"
                      className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                    >
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                      placeholder="Provide details about your leave request..."
                      required
                      disabled={isLoading} // Only disabled for loading, NOT for demo
                    />
                  </div>

                  {/* Proof Attachment */}
                  <div className="mb-6">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                      Proof <span className="text-red-500">*</span>
                    </label>

                    {/* File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      accept="image/*,.pdf"
                      disabled={isLoading || !!proof} // Only disabled for loading or if file already selected
                    />

                    {/* Upload Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading || !!proof} // Only disabled for loading or if file already selected
                      className={`w-full border-2 border-dashed rounded-lg px-3 sm:px-4 py-4 sm:py-6 text-center transition-all ${
                        proof
                          ? "border-gray-200 bg-gray-50 cursor-not-allowed"
                          : "border-primary-300 hover:border-primary-500 hover:bg-primary-50 cursor-pointer"
                      }`}
                    >
                      <Upload
                        className={`mx-auto mb-2 ${
                          proof ? "text-gray-400" : "text-primary-600"
                        }`}
                        size={28}
                      />
                      <p
                        className={`text-xs sm:text-sm ${
                          proof ? "text-gray-400" : "text-gray-600"
                        }`}
                      >
                        {proof ? "File attached" : "Click to upload proof"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Images, PDF files supported (Max 5MB)
                      </p>
                    </button>

                    {/* File Display */}
                    {proof && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                            <FileIcon
                              className="text-primary-600 flex-shrink-0"
                              size={18}
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-medium text-gray-700 truncate">
                                {proof.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {(proof.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={removeFile}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1 transition-colors flex-shrink-0"
                            disabled={isLoading}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                    {/* Error Message */}
                    {proofError && (
                      <p className="text-red-600 text-xs sm:text-sm mt-2">
                        {proofError}
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 justify-end">
                    <button
                      type="button"
                      onClick={closeModal}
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
                      disabled={isButtonDisabled} // Disabled for demo OR loading
                      title={isDemoIntern ? "Not available for demo accounts" : ""}
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                          Submitting...
                        </>
                      ) : (
                        "Submit Request"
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

export default CreateLeaveRequestModal;
