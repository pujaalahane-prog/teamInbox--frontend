
import {
  MessageCircle,
  Phone,
  User,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";
import MessageInput from "./MessageInput";
import {
  useConversationMessages,
  useMarkConversationAsRead,
  useToggleStarMessage,
} from "../../hooks/useWhatsApp";
import MessageBubble from "./MessageBubble";
import { useEffect, useRef, useState } from "react";
function ChatWindow({ conversation, onBack, targetMessageId }) {
  const bottomRef = useRef(null);
  // Store messages that are currently being sent
  const [pendingMessages, setPendingMessages] = useState([]);
  // Highlight the selected starred message
  const [highlightedMessageId, setHighlightedMessageId] = useState(null);
  // Handle Star / Unstar message action
  const { mutate: toggleStarMessage } = useToggleStarMessage();

  // Call backend API using the selected message ID
  const handleStarMessage = (message) => {
    if (!message?._id) return;

    toggleStarMessage(message._id);
  };
  // Keep temporary attachment preview URLs for cleanup
  const pendingUrlsRef = useRef(new Map());

  // Add a temporary message immediately when employee clicks Send
  const handleOptimisticSend = ({ tempId, messageText, file }) => {
    let attachments = [];

    if (file) {
      const fileUrl = URL.createObjectURL(file);

      pendingUrlsRef.current.set(tempId, fileUrl);

      // Identify attachment type from MIME type
      const fileType = file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("audio/")
            ? "audio"
            : "document";

      attachments = [
        {
          _id: `${tempId}-attachment`,
          fileUrl,
          fileName: file.name,
          fileType,
          mimeType: file.type,
          fileSize: file.size,
        },
      ];
    }

    setPendingMessages((previous) => [
      ...previous,
      {
        _id: tempId,
        direction: "outgoing",
        message: messageText,
        messageType: file ? "media" : "text",
        status: "pending",
        createdAt: new Date().toISOString(),
        attachments,
      },
    ]);
  };

  // Remove temporary message after successful API response
  // Remove temporary message immediately after API success
  const handleOptimisticSuccess = (tempId) => {
    // Remove duplicate pending bubble immediately
    setPendingMessages((previous) =>
      previous.filter((item) => item._id !== tempId),
    );

    // Release temporary attachment preview URL
    const fileUrl = pendingUrlsRef.current.get(tempId);

    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
      pendingUrlsRef.current.delete(tempId);
    }

    // Refresh actual messages from database
    refetch();
  };

  // Show failed status if API request fails
  const handleOptimisticError = (tempId) => {
    setPendingMessages((previous) =>
      previous.map((item) =>
        item._id === tempId ? { ...item, status: "failed" } : item,
      ),
    );
  };

  // Release remaining preview URLs when chat unmounts
  useEffect(() => {
    return () => {
      pendingUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      pendingUrlsRef.current.clear();
    };
  }, []);
  const conversationId = conversation?._id;

  const { mutate: markConversationAsRead } = useMarkConversationAsRead();

  useEffect(() => {
    if (!conversationId) return;

    markConversationAsRead(conversationId);
  }, [conversationId, markConversationAsRead]);
  const customer = conversation?.customerId;

  const { data, isLoading, isError, refetch } = useConversationMessages(
    conversation?._id,
    {
      page: 1,
      limit: 100,
    },
  );

  const messages = data?.data?.messages || [];
  // Scroll to the selected starred message
  useEffect(() => {
    if (!targetMessageId || isLoading || !messages.length) return;

    const targetMessage = document.getElementById(`message-${targetMessageId}`);

    if (!targetMessage) return;

    // Highlight selected message
    setHighlightedMessageId(targetMessageId);

    // Scroll to the particular message
    targetMessage.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    // Remove highlight after 3 seconds
    const timer = setTimeout(() => {
      setHighlightedMessageId(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [targetMessageId, messages, isLoading]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-gray-50 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <MessageCircle size={36} className="text-gray-400" />
        </div>

        <h3 className="mt-5 text-lg font-semibold text-gray-800">
          Welcome to GPGS Connect
        </h3>

        <p className="mt-2 max-w-sm text-sm text-gray-500">
          Select a conversation to view messages and reply to your customers.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-gray-50">
      {/* Chat Header */}
      <header className="flex h-[64px] shrink-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 sm:h-[72px] sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100">
            {customer?.profilePicture ? (
              <img
                src={customer.profilePicture}
                alt={customer?.name || "Customer"}
                className="h-full w-full object-cover"
              />
            ) : (
              <User size={20} className="text-gray-500" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-gray-900">
              {customer?.name || "Unknown Customer"}
            </h3>

            <p className="mt-0.5 text-xs text-gray-500">
              {customer?.phoneNumber || ""}
            </p>
          </div>
        </div>
        {/* Mobile back button */}
        <button
          type="button"
          onClick={onBack}
          title="Back to conversations"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 sm:hidden"
        >
          <ArrowLeft size={21} />
        </button>
        <button
          type="button"
          title="Customer phone number"
          onClick={() => {
            if (customer?.phoneNumber) {
              window.open(`tel:${customer.phoneNumber}`, "_self");
            }
          }}
          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
        >
          <Phone size={17} />
        </button>
      </header>

      {/* Message History */}
      <main className="min-h-0 flex-1 overflow-y-auto px-2 py-3 sm:px-4 sm:py-4 lg:px-5 lg:py-5">
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <LoaderCircle size={28} className="animate-spin text-gray-400" />
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-sm text-red-600">Failed to load messages.</p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-2 text-sm font-medium text-gray-800 underline"
            >
              Try again
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="rounded-lg bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
              No messages in this conversation.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl flex-col gap-3">
            {/* Existing messages from MongoDB */}
            {messages.map((message) => (
              <div
                key={message._id}
                id={`message-${message._id}`}
                className={`rounded-xl transition-all duration-500 ${
                  highlightedMessageId === message._id
                    ? "bg-yellow-100 ring-2 ring-yellow-400"
                    : ""
                }`}
              >
                <MessageBubble message={message} onStar={handleStarMessage} />
              </div>
            ))}
            {/* Temporary messages currently being sent */}
            {pendingMessages.map((message) => (
              <MessageBubble key={message._id} message={message} />
            ))}

            <div ref={bottomRef} />
          </div>
        )}
      </main>
      <MessageInput
        conversation={conversation}
        onOptimisticSend={handleOptimisticSend}
        onOptimisticSuccess={handleOptimisticSuccess}
        onOptimisticError={handleOptimisticError}
      />
    </div>
  );
}

export default ChatWindow;
