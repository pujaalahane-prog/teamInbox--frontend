import { useEffect, useRef, useState } from "react";
import {
  Send,
  LoaderCircle,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
} from "lucide-react";

import { useSendMessage, useSendMediaMessage } from "../../hooks/useWhatsApp";

function MessageInput({
  conversation,
  onOptimisticSend,
  onOptimisticSuccess,
  onOptimisticError,
}) {
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const fileInputRef = useRef(null);

  // Existing text message mutation
  const sendMessageMutation = useSendMessage();

  // New attachment message mutation
  const sendMediaMutation = useSendMediaMessage();

  // Check whether either message is currently sending
  const isSending =
    sendMessageMutation.isPending || sendMediaMutation.isPending;

  const customer = conversation?.customerId;

  // Release temporary preview URL when the component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Open file picker
  const handleAttachmentClick = () => {
    fileInputRef.current?.click();
  };

  // Handle selected attachment
  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Allow image, video, audio and PDF attachments
    const allowedTypes = ["image/", "video/", "audio/", "application/pdf"];

    const isAllowed = allowedTypes.some((type) =>
      type.endsWith("/") ? file.type.startsWith(type) : file.type === type,
    );

    if (!isAllowed) {
      alert("Please select an image, video, audio or PDF file.");
      event.target.value = "";
      return;
    }

    // Keep the upload size within the backend's 16 MB limit
    if (file.size > 16 * 1024 * 1024) {
      alert("File size cannot exceed 16 MB.");
      event.target.value = "";
      return;
    }

    // Revoke previous preview URL
    setPreviewUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }

      return file.type.startsWith("image/") || file.type.startsWith("video/")
        ? URL.createObjectURL(file)
        : "";
    });

    setSelectedFile(file);
  };

  // Remove selected attachment
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Identify selected attachment icon
  const getFileIcon = () => {
    if (selectedFile?.type.startsWith("image/")) {
      return <ImageIcon size={22} />;
    }

    if (selectedFile?.type.startsWith("video/")) {
      return <Video size={22} />;
    }

    if (selectedFile?.type.startsWith("audio/")) {
      return <Music size={22} />;
    }

    return <FileText size={22} />;
  };

  // Format attachment size
  const formatFileSize = (size) => {
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Send text or attachment with optional caption
  const handleSend = async () => {
    const messageText = message.trim();

    if (!customer?.phoneNumber || isSending) return;

    // Do not send an empty message
    if (!messageText && !selectedFile) return;
    // Create a unique ID for the temporary message bubble
    const tempId = `temp-${Date.now()}`;

    // Immediately display the message in ChatWindow
    onOptimisticSend?.({
      tempId,
      messageText,
      file: selectedFile,
    });
    try {
      // If an attachment is selected, send it with optional caption
      if (selectedFile) {
        const formData = new FormData();

        // Field name must match whatsappUpload.single("file")
        formData.append("file", selectedFile);

        // Send recipient phone number
        formData.append("to", customer.phoneNumber);

        // Send caption along with supported media
        formData.append("caption", messageText);

        await sendMediaMutation.mutateAsync(formData);
        // Replace temporary bubble with the actual saved message
        await onOptimisticSuccess?.(tempId);
        // Clear attachment after successful sending
        handleRemoveFile();
        setMessage("");

        return;
      }

      // Otherwise send a normal text message
      await sendMessageMutation.mutateAsync({
        to: customer.phoneNumber,
        message: messageText,
      });

      // Remove temporary message after API success
      onOptimisticSuccess?.(tempId);

      // Clear input
      setMessage("");
    } catch (error) {
      console.error(
        "WhatsApp message sending failed:",
        error.response?.data || error.message,
      );
      // Change the temporary bubble status to failed
      onOptimisticError?.(tempId);
    }
  };

  // Press Enter to send; Shift + Enter creates a new line
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  // Handle images pasted directly from the clipboard.
  const handlePaste = (event) => {
    const clipboardItems = Array.from(event.clipboardData?.items || []);

    // Find an image from the copied clipboard content.
    const imageItem = clipboardItems.find((item) =>
      item.type.startsWith("image/"),
    );

    // Allow normal text paste when clipboard has no image.
    if (!imageItem) return;

    const file = imageItem.getAsFile();

    if (!file) return;

    // Validate pasted image size.
    if (file.size > 16 * 1024 * 1024) {
      event.preventDefault();
      alert("Image size cannot exceed 16 MB.");
      return;
    }

    // Prevent the browser from pasting image data as text.
    event.preventDefault();

    // Give the pasted image a readable filename.
    const pastedFile = new File(
      [file],
      `pasted-image-${Date.now()}.${file.type.split("/")[1] || "png"}`,
      { type: file.type },
    );

    // Release the previous preview URL.
    setPreviewUrl((previousUrl) => {
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }

      return URL.createObjectURL(pastedFile);
    });

    // Store pasted image for the existing media upload flow.
    setSelectedFile(pastedFile);
  };

  if (!conversation) return null;

  return (
    <div className="shrink-0 border-t border-gray-200 bg-white p-4">
      {/* Show text or attachment sending errors */}
      {(sendMessageMutation.isError || sendMediaMutation.isError) && (
        <p className="mb-2 text-xs text-red-600">
          {sendMediaMutation.error?.response?.data?.message ||
            sendMessageMutation.error?.response?.data?.message ||
            "Message could not be sent. Please try again."}
        </p>
      )}

      <div className="mx-auto max-w-4xl">
        {/* Hidden file picker */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,audio/*,application/pdf"
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Selected attachment preview */}
        {selectedFile && (
          <div className="mb-3 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
            {/* Image preview */}
            {selectedFile.type.startsWith("image/") && previewUrl ? (
              <img
                src={previewUrl}
                alt="Attachment preview"
                className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
              />
            ) : selectedFile.type.startsWith("video/") && previewUrl ? (
              /* Video preview */
              <video
                src={previewUrl}
                className="h-16 w-20 rounded-lg border border-gray-200 object-cover"
              />
            ) : (
              /* Audio and document preview */
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700">
                {getFileIcon()}
              </div>
            )}

            {/* File details */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-800">
                {selectedFile.name}
              </p>

              <p className="text-xs text-gray-500">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>

            {/* Remove attachment */}
            <button
              type="button"
              onClick={handleRemoveFile}
              disabled={isSending}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-red-600 disabled:opacity-50"
              title="Remove attachment"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* Message input and attachment controls */}
        <div className="flex items-end gap-3">
          {/* Attachment button */}
          <button
            type="button"
            onClick={handleAttachmentClick}
            disabled={isSending}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
            title="Attach image, video, audio or PDF"
          >
            <Paperclip size={19} />
          </button>

          {/* Message and caption input */}
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onPaste={handlePaste}
            onKeyDown={handleKeyDown}
            placeholder={
              selectedFile ? "Add a caption..." : "Type a message..."
            }
            rows={1}
            disabled={isSending}
            className="max-h-32 min-h-11 flex-1 resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:bg-white disabled:opacity-60"
          />

          {/* Send text or attachment */}
          {/* Show Send button only when message or attachment exists */}
          {(message.trim() || selectedFile) && (
            <button
              type="button"
              onClick={handleSend}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black text-white transition hover:bg-gray-800"
              title="Send message"
            >
              <Send size={18} />
            </button>
          )}
        </div>

        <p className="mt-2 text-[11px] text-gray-400">
          Press Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}

export default MessageInput;
