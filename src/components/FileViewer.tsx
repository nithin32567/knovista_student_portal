import { useState } from "react";
import {
  Download,
  FileText,
  ExternalLink,
  Eye,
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

  const handlePreview = () => {
    onFileAccess?.();
    window.open(fileUrl, "_blank");
  };

  const extension = getFileExtension(fileName);
  const fileIcon = getFileIcon(extension);
  const fileType = getFileType(extension);

  // Check if file can be previewed in browser
  const canPreview = ["pdf", "jpg", "jpeg", "png", "gif", "txt"].includes(
    extension
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* File Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-white text-center">
        <div className="text-6xl mb-4">{fileIcon}</div>
        <h3 className="text-xl font-semibold mb-2">{fileName}</h3>
        <p className="text-blue-100">{fileType}</p>
      </div>

      {/* File Actions */}
      <div className="p-6">
        <div className="space-y-4">
          {/* File Info */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <FileText
                size={20}
                className="text-gray-500 dark:text-gray-400"
              />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {fileName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click the buttons below to access this file
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {downloadError && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle size={16} className="text-red-500" />
                <p className="text-red-700 dark:text-red-300 text-sm">
                  {downloadError}
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Preview Button (if supported) */}
            {canPreview && (
              <button
                onClick={handlePreview}
                className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105"
              >
                <Eye size={16} />
                <span>Preview</span>
                <ExternalLink size={14} />
              </button>
            )}

            {/* Download Button */}
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 ${
                isDownloading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              {isDownloading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download size={16} />
                  <span>Download</span>
                </>
              )}
            </button>
          </div>

          {/* Additional Info */}
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              File will open in a new tab or download to your device
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileViewer;
