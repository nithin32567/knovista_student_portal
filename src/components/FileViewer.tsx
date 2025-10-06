import { useState } from "react";
import {
  Download,
  FileText,
  Loader,
  AlertCircle,
} from "lucide-react";

interface FileViewerProps {
  fileUrl: string;
  fileName: string;
  onFileAccess?: () => void;
}

const FileViewer: React.FC<FileViewerProps> = ({
  fileUrl,
  fileName,
  onFileAccess,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const getFileExtension = (filename: string) => {
    return filename.split(".").pop()?.toLowerCase() || "";
  };

  const getFileIcon = (extension: string) => {
    switch (extension) {
      case "pdf":
        return "📄";
      case "doc":
      case "docx":
        return "📝";
      case "xls":
      case "xlsx":
        return "📊";
      case "ppt":
      case "pptx":
        return "📋";
      case "zip":
      case "rar":
        return "🗜️";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "🖼️";
      case "txt":
        return "📄";
      default:
        return "📁";
    }
  };

  const getFileType = (extension: string) => {
    switch (extension) {
      case "pdf":
        return "PDF Document";
      case "doc":
      case "docx":
        return "Word Document";
      case "xls":
      case "xlsx":
        return "Excel Spreadsheet";
      case "ppt":
      case "pptx":
        return "PowerPoint Presentation";
      case "zip":
      case "rar":
        return "Archive File";
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
        return "Image File";
      case "txt":
        return "Text File";
      default:
        return "File";
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      setDownloadError(null);

      // Mark file as accessed
      onFileAccess?.();

      // Create a temporary link and trigger download
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = fileName;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      setDownloadError("Failed to download file. Please try again.");
      console.error("Download error:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const extension = getFileExtension(fileName);
  const fileIcon = getFileIcon(extension);
  const fileType = getFileType(extension);

  const isPDF = extension === "pdf";

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* File Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 sm:p-6 md:p-8 text-white text-center">
        <div className="text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-4">
          {fileIcon}
        </div>
        <h3 className="text-lg sm:text-xl font-semibold mb-1 sm:mb-2 px-2 line-clamp-2">
          {fileName}
        </h3>
        <p className="text-blue-100 text-sm sm:text-base">{fileType}</p>
      </div>

      {/* PDF Viewer or File Actions */}
      {isPDF ? (
        <div className="p-4 sm:p-6">
          <div className="space-y-3 sm:space-y-4">
            {/* PDF Viewer */}
            <div className="bg-gray-50/50 rounded-lg overflow-hidden border border-gray-200">
              <object
                data={fileUrl}
                type="application/pdf"
                className="w-full h-[500px] sm:h-[600px]"
                onLoad={() => onFileAccess?.()}
              >
                <p className="p-4 text-center text-gray-600">
                  Unable to display PDF. Please download to view.
                </p>
              </object>
            </div>

            {/* Download PDF Button */}
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 text-sm sm:text-base ${
                isDownloading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              {isDownloading ? (
                <>
                  <Loader size={16} className="animate-spin flex-shrink-0" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download size={16} className="flex-shrink-0" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <div className="space-y-3 sm:space-y-4">
            {/* File Info */}
            <div className="bg-gray-50/50 rounded-lg p-3 sm:p-4">
              <div className="flex items-start space-x-3">
                <FileText
                  size={18}
                  className="text-gray-500 mt-0.5 flex-shrink-0 sm:w-5 sm:h-5"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm sm:text-base break-all">
                    {fileName}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">
                    Click the button below to download this file
                  </p>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {downloadError && (
              <div className="bg-red-50/20 border border-red-200 rounded-lg p-3 sm:p-4">
                <div className="flex items-start space-x-2">
                  <AlertCircle
                    size={16}
                    className="text-red-500 mt-0.5 flex-shrink-0"
                  />
                  <p className="text-red-700 text-xs sm:text-sm">
                    {downloadError}
                  </p>
                </div>
              </div>
            )}

            {/* Download Button */}
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 text-sm sm:text-base ${
                isDownloading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              {isDownloading ? (
                <>
                  <Loader size={16} className="animate-spin flex-shrink-0" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download size={16} className="flex-shrink-0" />
                  <span>Download</span>
                </>
              )}
            </button>

            {/* Additional Info */}
            <div className="text-center">
              <p className="text-xs text-gray-500 px-2">
                File will download to your device
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileViewer;
