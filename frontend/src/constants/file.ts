export const FILE_TYPE_GROUPS = [
  {
    label: "Images",
    options: [
      { value: "image/jpeg", label: "JPEG Image" },
      { value: "image/png", label: "PNG Image" },
      { value: "image/gif", label: "GIF Image" },
      { value: "image/webp", label: "WebP Image" },
      { value: "image/svg+xml", label: "SVG Image" },
    ],
  },
  {
    label: "Documents",
    options: [
      { value: "application/pdf", label: "PDF Document" },
      { value: "application/msword", label: "Word Document" },
      {
        value:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        label: "Word Document (DOCX)",
      },
      { value: "application/vnd.ms-excel", label: "Excel Spreadsheet" },
      {
        value:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        label: "Excel Spreadsheet (XLSX)",
      },
      { value: "text/plain", label: "Text File" },
      { value: "text/csv", label: "CSV File" },
    ],
  },
  {
    label: "Archives",
    options: [
      { value: "application/zip", label: "ZIP Archive" },
      { value: "application/x-rar-compressed", label: "RAR Archive" },
      { value: "application/x-7z-compressed", label: "7-Zip Archive" },
      { value: "application/x-tar", label: "TAR Archive" },
    ],
  },
  {
    label: "Media",
    options: [
      { value: "video/mp4", label: "MP4 Video" },
      { value: "video/mpeg", label: "MPEG Video" },
      { value: "audio/mpeg", label: "MP3 Audio" },
      { value: "audio/wav", label: "WAV Audio" },
    ],
  },
  {
    label: "Code",
    options: [
      { value: "text/html", label: "HTML" },
      { value: "text/css", label: "CSS" },
      { value: "text/javascript", label: "JavaScript" },
      { value: "application/json", label: "JSON" },
      { value: "application/xml", label: "XML" },
    ],
  },
];
