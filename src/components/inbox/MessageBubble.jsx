import { useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  LoaderCircle,
  FileText,
  Download,
  Play,
  Pause,
  Mic,
  MoreVertical,
} from "lucide-react";
import MessageActionMenu from "./MessageActionMenu";
// Convert bytes into a readable file size
const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return "";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// Convert audio seconds into MM:SS format
const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

// WhatsApp-style audio player
function AudioMessage({ attachment, isOutgoing }) {
  // Keep a reference to the actual audio element
  const audioRef = useRef(null);

  // Track whether audio is currently playing
  const [isPlaying, setIsPlaying] = useState(false);

  // Track audio playback progress
  const [currentTime, setCurrentTime] = useState(0);

  // Track total audio duration
  const [duration, setDuration] = useState(0);

  // Generate consistent waveform bar heights
  const waveform = [
    12, 18, 25, 15, 30, 22, 36, 19, 28, 15, 32, 23, 40, 18, 27, 34, 16, 29, 21,
    37, 15, 26, 33, 19, 30, 14, 24, 35, 18, 28, 15, 32, 22, 38, 17, 26,
  ];

  // Calculate played percentage for waveform progress
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Play or pause the audio
  const handlePlayPause = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error("Audio Playback Error:", error);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  // Update the waveform as audio plays
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  // Get audio duration after metadata loads
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  // Reset player when audio finishes
  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  // Seek to the selected waveform position
  const handleSeek = (event) => {
    const audio = audioRef.current;

    if (!audio || !duration) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const clickPosition = (event.clientX - rect.left) / rect.width;

    audio.currentTime = clickPosition * duration;
    setCurrentTime(audio.currentTime);
  };

  return (
    <div className="flex w-full min-w-[250px] max-w-sm items-center gap-3 rounded-xl bg-white p-3">
      {/* Hidden audio element handles actual playback */}
      <audio
        ref={audioRef}
        src={attachment.fileUrl}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Play and pause control */}
      <button
        type="button"
        onClick={handlePlayPause}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-900 transition hover:bg-gray-100"
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
      >
        {isPlaying ? (
          <Pause size={23} fill="currentColor" />
        ) : (
          <Play size={23} fill="currentColor" />
        )}
      </button>

      {/* Waveform and duration */}
      <div className="min-w-0 flex-1">
        {/* Clickable waveform */}
        <div
          onClick={handleSeek}
          className="flex h-9 cursor-pointer items-center gap-[3px]"
          role="slider"
          aria-label="Audio progress"
          aria-valuemin={0}
          aria-valuemax={duration || 0}
          aria-valuenow={currentTime}
          tabIndex={0}
          onKeyDown={(event) => {
            // Allow keyboard users to seek through audio
            if (event.key === "ArrowRight" && audioRef.current) {
              audioRef.current.currentTime = Math.min(
                duration,
                currentTime + 5,
              );
            }

            if (event.key === "ArrowLeft" && audioRef.current) {
              audioRef.current.currentTime = Math.max(0, currentTime - 5);
            }
          }}
        >
          {waveform.map((height, index) => {
            // Calculate the progress position of each waveform bar
            const barPosition = ((index + 1) / waveform.length) * 100;
            const isActive = barPosition <= progress;

            return (
              <span
                key={index}
                className={`flex-1 rounded-full transition-colors ${
                  isActive ? "bg-sky-500" : "bg-gray-300"
                }`}
                style={{ height: `${height}px` }}
              />
            );
          })}
        </div>

        {/* Current playback time and total duration */}
        <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500">
          <span>
            {isPlaying || currentTime > 0
              ? formatDuration(currentTime)
              : formatDuration(duration)}
          </span>

          {duration > 0 && <span>{formatDuration(duration)}</span>}
        </div>
      </div>

      {/* Microphone indicator */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50">
        <Mic size={17} className="text-sky-500" />
      </div>
    </div>
  );
}

function MessageBubble({ message, onStar, isHighlighted = false }) {
  // Identify whether the message was sent by an employee
  const isOutgoing = message.direction === "outgoing";

  // Get attachments associated with this message
  const attachments = message.attachments || [];

  // Controls the visibility of the message action menu.
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);

  // Stores the message container reference for menu positioning.
  const messageRef = useRef(null);
  // Copies the selected message text to the clipboard.
  // No backend API is required because copying is handled by the browser.

  // Copy message text or image to the system clipboard.
  const handleCopyMessage = async (selectedMessage) => {
    try {
      // Get message text and attachments.
      const messageText = selectedMessage?.message || "";
      const messageAttachments = selectedMessage?.attachments || [];

      // Find the first image attachment.
      const imageAttachment = messageAttachments.find((attachment) => {
        const mimeType = (attachment.mimeType || "").toLowerCase();

        return mimeType.startsWith("image/") || attachment.fileType === "image";
      });

      // Copy image when an image attachment exists.
      if (imageAttachment?.fileUrl) {
        // Fetch image data from Cloudinary.
        const response = await fetch(imageAttachment.fileUrl);

        if (!response.ok) {
          throw new Error("Unable to download image for copying.");
        }

        const imageBlob = await response.blob();

        // Clipboard image data must be PNG.
        let pngBlob = imageBlob;

        if (imageBlob.type !== "image/png") {
          const bitmap = await createImageBitmap(imageBlob);

          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;

          const context = canvas.getContext("2d");

          if (!context) {
            bitmap.close();
            throw new Error("Unable to process image.");
          }

          context.drawImage(bitmap, 0, 0);

          pngBlob = await new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error("Image conversion failed."));
              }
            }, "image/png");
          });

          bitmap.close();
        }

        // Copy PNG image to system clipboard.
        await navigator.clipboard.write([
          new ClipboardItem({
            "image/png": pngBlob,
          }),
        ]);

        console.log("Image copied successfully.");
        return;
      }

      // Copy text when no image attachment exists.
      if (messageText.trim()) {
        await navigator.clipboard.writeText(messageText);

        console.log("Message copied successfully.");
        return;
      }

      console.warn("No text or image available to copy.");
    } catch (error) {
      console.error("Copy Message Error:", error);
    }
  };

  // Format message creation time
  const formattedTime = message.createdAt
    ? new Date(message.createdAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  // Render WhatsApp delivery status icons
  const renderStatus = () => {
    if (!isOutgoing) return null;

    switch (message.status) {
      case "pending":
        return (
          <LoaderCircle size={14} className="animate-spin text-gray-500" />
        );

      case "sent":
        return <Check size={14} className="text-gray-500" />;

      case "delivered":
      case "read":
        return (
          <CheckCheck
            size={15}
            className={
              message.status === "read" ? "text-blue-500" : "text-gray-500"
            }
          />
        );

      case "failed":
        return <AlertCircle size={14} className="text-red-500" />;

      default:
        return null;
    }
  };

  // Render an individual attachment based on its MIME type
  const renderAttachment = (attachment) => {
    const fileUrl = attachment.fileUrl;
    const mimeType = (attachment.mimeType || "").toLowerCase();
    const fileName = attachment.fileName || "WhatsApp attachment";

    // Do not render an attachment without a URL
    if (!fileUrl) return null;

    // Identify attachment types
    const isImage =
      mimeType.startsWith("image/") || attachment.fileType === "image";

    const isVideo =
      mimeType.startsWith("video/") || attachment.fileType === "video";

    const isAudio =
      mimeType.startsWith("audio/") || attachment.fileType === "audio";

    const isPdf =
      mimeType === "application/pdf" || fileName.toLowerCase().endsWith(".pdf");

    const fileSize = formatFileSize(attachment.fileSize);

    // Display image preview
    if (isImage) {
      return (
        <a
          key={attachment._id}
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block overflow-hidden rounded-lg"
        >
          <img
            src={fileUrl}
            alt={fileName}
            className="max-h-64 w-full rounded-lg object-contain"
            loading="lazy"
          />
        </a>
      );
    }

    // Display video player
    if (isVideo) {
      return (
        <video
          key={attachment._id}
          src={fileUrl}
          controls
          playsInline
          preload="metadata"
          className="max-h-64 w-full rounded-lg bg-black"
        />
      );
    }

    // Display custom WhatsApp-style audio player
    if (isAudio) {
      return (
        <AudioMessage
          key={attachment._id}
          attachment={attachment}
          isOutgoing={isOutgoing}
        />
      );
    }

    // Display PDF document card
    if (isPdf) {
      return (
        <a
          key={attachment._id}
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 hover:bg-gray-50"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
            <FileText size={23} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-900">
              {fileName}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {fileSize ? `${fileSize} • ` : ""}
              PDF
            </p>
          </div>

          <Download size={19} className="shrink-0 text-gray-500" />
        </a>
      );
    }

    // Display other documents
    return (
      <a
        key={attachment._id}
        href={fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 hover:bg-gray-50"
      >
        <FileText size={22} className="shrink-0 text-gray-600" />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">
            {fileName}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {fileSize ? `${fileSize} • ` : ""}
            Document
          </p>
        </div>

        <Download size={19} className="text-gray-500" />
      </a>
    );
  };

  return (
    <div
      id={`message-${message._id}`}
      className={`group flex w-full ${
        isOutgoing ? "justify-end" : "justify-start"
      }`}
      onContextMenu={(event) => {
        // Prevent the browser's default right-click menu.
        event.preventDefault();

        // Open the action menu for the selected message.
        setIsActionMenuOpen(true);
      }}
    >
      {/* Message bubble container */}
      <div
        ref={messageRef}
        className={`relative max-w-[75%] min-w-[120px] rounded-xl px-3 py-2 shadow-sm transition-all duration-500 ${
          isOutgoing
            ? "rounded-br-sm bg-green-100 text-gray-900"
            : "rounded-bl-sm border border-gray-200 bg-white text-gray-900"
        } ${isHighlighted ? "ring-2 ring-yellow-400 shadow-lg" : ""}`}
      >
        {/* Message action button - visible when hovering over a message */}
        <button
          type="button"
          title="Message options"
          aria-label="Open message options"
          onClick={() => setIsActionMenuOpen((previous) => !previous)}
          className="absolute -top-1 right-0 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 opacity-0 shadow-sm transition hover:bg-gray-100 group-hover:opacity-100 focus:opacity-100"
        >
          <MoreVertical size={17} />
        </button>

        {/* Display the message action menu when requested */}
        {isActionMenuOpen && (
          <MessageActionMenu
            message={message}
            onStar={onStar}
            onCopy={handleCopyMessage}
            onClose={() => setIsActionMenuOpen(false)}
          />
        )}
        {/* Render all message attachments */}
        {attachments.length > 0 && (
          <div className="mb-2 space-y-2">
            {attachments.map((attachment) => renderAttachment(attachment))}
          </div>
        )}

        {/* Display message text or media caption */}
        {/* Display message text or media caption */}
        {message.message && (
          <p className="whitespace-pre-wrap break-words text-sm">
            {message.message}

            {/* Show star beside text for text-only messages */}
            {message.isStarred && attachments.length === 0 && (
              <span
                title="Starred message"
                className="ml-2 inline-block align-middle text-[12px]"
              >
                ⭐
              </span>
            )}
          </p>
        )}

        {/* Show fallback when no message or attachment exists */}
        {!message.message && attachments.length === 0 && (
          <p className="text-sm text-gray-500">
            [{message.messageType || "unknown"}]
          </p>
        )}

        {/* Display employee name for outgoing messages */}
        {isOutgoing && message.employeeId?.name && (
          <p className="mt-1 text-[10px] font-medium text-gray-500">
            {message.employeeId.name}
          </p>
        )}

        {/* Display message time and delivery status */}
        {/* Display star indicator, message time and delivery status */}
        <div className="mt-1 flex items-center justify-end gap-1">
          {!message.message && message.isStarred && (
            <span title="Starred message" className="mr-1 text-[12px] ">
              ⭐
            </span>
          )}

          <span className="text-[10px] text-gray-500">{formattedTime}</span>

          {renderStatus()}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
