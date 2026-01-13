import { useState, useRef, FormEvent, Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Upload, FileIcon, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useCreateTicketMutation } from "../store/api/apiSlice";

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
}

const CreateTicketModal = ({
  isOpen,
  onClose,
  studentId,
}: CreateTicketModalProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [internType, setInternType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [createTicket, { isLoading, error }] = useCreateTicketMutation();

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const fileArray = Array.from(files);
      const totalFiles = attachments.length + fileArray.length;

      if (totalFiles > 5) {
        toast.error("You can only upload up to 5 attachments", {
          duration: 3000,
        });
        return;
      }

      setAttachments([...attachments, ...fileArray]);
    }
  };

  const removeFile = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  // Check if intern_type is "demo" to disable button only
  const isDemoIntern = internType === "demo";
  const isButtonDisabled = isLoading || isDemoIntern;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Check if intern_type is demo
    if (isDemoIntern) {
      toast.error("Ticket creation is not available for demo accounts.", {
        duration: 3000,
      });
      return;
    }

    if (!title.trim() || !description.trim()) {
      toast.error("Please fill in all required fields", {
        duration: 3000,
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("student_id", studentId.toString());
      formData.append("title", title);
      formData.append("description", description);

      attachments.forEach((file) => {
        formData.append("attachments[]", file);
      });

      const response = await createTicket(formData).unwrap();

      if (response.success) {
        // Reset form
        setTitle("");
        setDescription("");
        setAttachments([]);
        onClose();

        toast.success("Ticket created successfully!", {
          duration: 3000,
          icon: "✅",
        });
      }
    } catch (err: any) {
      console.error("Failed to create ticket:", err);
      toast.error(
        err?.data?.message || "Failed to create ticket. Please try again.",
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
                    Create Support Ticket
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
                          "Failed to create ticket"}
                      </div>
                    </div>
                  )}

                  {/* Title */}
                  <div className="mb-4">
                    <label
                      htmlFor="title"
                      className="block text-xs sm:text-sm font-medium text-gray-700 mb-2"
                    >
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
                      placeholder="Brief description of your issue"
                      required
                      disabled={isLoading} // Only disabled for loading, NOT for demo
                    />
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
                      rows={5}
                      className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all resize-none"
                      placeholder="Provide detailed information about your issue..."
                      required
                      disabled={isLoading} // Only disabled for loading, NOT for demo
                    />
                  </div>

                  {/* Attachments */}
                  <div className="mb-6">
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                      Attachments{" "}
                      <span className="text-gray-500 text-xs">
                        (Optional, max 5)
                      </span>
                    </label>

                    {/* File Input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      disabled={isLoading || attachments.length >= 5}
                    />

                    {/* Upload Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading || attachments.length >= 5}
                      className={`w-full border-2 border-dashed rounded-lg px-3 sm:px-4 py-4 sm:py-6 text-center transition-all ${
                        attachments.length >= 5
                          ? "border-gray-200 bg-gray-50 cursor-not-allowed"
                          : "border-primary-300 hover:border-primary-500 hover:bg-primary-50 cursor-pointer"
                      }`}
                    >
                      <Upload
                        className={`mx-auto mb-2 ${
                          attachments.length >= 5
                            ? "text-gray-400"
                            : "text-primary-600"
                        }`}
                        size={28}
                      />
                      <p
                        className={`text-xs sm:text-sm ${
                          attachments.length >= 5
                            ? "text-gray-400"
                            : "text-gray-600"
                        }`}
                      >
                        {attachments.length >= 5
                          ? "Maximum files reached"
                          : "Click to upload files"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Images, PDF, DOC files supported
                      </p>
                    </button>

                    {/* File List */}
                    {attachments.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {attachments.map((file, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-2 sm:p-3 bg-gray-50 rounded-lg border border-gray-200"
                          >
                            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                              <FileIcon
                                className="text-primary-600 flex-shrink-0"
                                size={18}
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm font-medium text-gray-700 truncate">
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {(file.size / 1024).toFixed(2)} KB
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1 transition-colors flex-shrink-0"
                              disabled={isLoading}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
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
                          Creating...
                        </>
                      ) : (
                        "Create Ticket"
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

export default CreateTicketModal;