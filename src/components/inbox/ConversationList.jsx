import { useMemo, useState } from "react";
import {
  Search,
  MessageSquare,
  RefreshCw,
  Star,
  ArrowLeft,
} from "lucide-react";

import {
  useConversations,
  useStarredMessages,
  useToggleStarMessage,
} from "../../hooks/useWhatsApp";

import ConversationItem from "./ConversationItem";
import MessageBubble from "./MessageBubble";
function ConversationList({ selectedConversationId, onSelectConversation }) {
  const [search, setSearch] = useState("");
  // Switch between conversations and starred messages
  const [showStarred, setShowStarred] = useState(false);

  // Fetch all starred messages
  const {
    data: starredData,
    isLoading: starredLoading,
    isError: starredError,
    refetch: refetchStarred,
    isFetching: starredFetching,
  } = useStarredMessages({ page: 1, limit: 100 });

  // Unstar a message
  const { mutate: toggleStarMessage } = useToggleStarMessage();

  const starredMessages = starredData?.data || [];

  const { data, isLoading, isError, refetch, isFetching } = useConversations({
    page: 1,
    limit: 100,
  });

  const conversations = data?.data || [];

  // Search conversations
  const filteredConversations = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) {
      return conversations;
    }

    return conversations.filter((conversation) => {
      const customer = conversation.customerId;

      return (
        customer?.name?.toLowerCase().includes(searchText) ||
        customer?.phoneNumber?.includes(searchText) ||
        conversation.lastMessage?.toLowerCase().includes(searchText)
      );
    });
  }, [conversations, search]);

  // Search starred messages
  const filteredStarredMessages = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) {
      return starredMessages;
    }

    return starredMessages.filter((message) => {
      const customer = message.customerId;

      return (
        customer?.name?.toLowerCase().includes(searchText) ||
        customer?.phoneNumber?.includes(searchText) ||
        message.message?.toLowerCase().includes(searchText)
      );
    });
  }, [starredMessages, search]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {showStarred ? "Starred Messages" : "Conversations"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {showStarred
                ? `${starredMessages.length} starred messages`
                : `${conversations.length} conversations`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Starred Messages view */}
            <button
              type="button"
              onClick={() => {
                setShowStarred((prev) => !prev);
                setSearch("");
              }}
              title={
                showStarred ? "Back to conversations" : "View starred messages"
              }
              className={`rounded-lg border p-2 transition ${
                showStarred
                  ? "border-gray-800 bg-gray-800 text-white"
                  : "border-gray-200 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {showStarred ? <ArrowLeft size={16} /> : <Star size={16} />}
            </button>

            {/* Refresh current view */}
            <button
              type="button"
              onClick={() => (showStarred ? refetchStarred() : refetch())}
              disabled={showStarred ? starredFetching : isFetching}
              title="Refresh"
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  (showStarred ? starredFetching : isFetching)
                    ? "animate-spin"
                    : ""
                }
              />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={
              showStarred
                ? "Search starred messages..."
                : "Search name, phone or message..."
            }
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Conversation List */}
      {/* Conversation / Starred Messages List */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {showStarred ? (
          starredLoading ? (
            <div className="space-y-3 p-4">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="animate-pulse space-y-2 border-b p-3"
                >
                  <div className="h-3 w-2/3 rounded bg-gray-200" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                </div>
              ))}
            </div>
          ) : starredError ? (
            <div className="p-6 text-center">
              <p className="text-sm text-red-600">
                Failed to load starred messages.
              </p>
              <button
                type="button"
                onClick={() => refetchStarred()}
                className="mt-3 text-sm font-medium underline"
              >
                Try again
              </button>
            </div>
          ) : filteredStarredMessages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <Star size={32} className="text-gray-300" />

              <p className="mt-3 text-sm font-semibold text-gray-700">
                {search
                  ? "No matching starred messages"
                  : "No starred messages"}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Starred messages will appear here.
              </p>
            </div>
          ) : (
            filteredStarredMessages.map((message) => {
              const customer = message.customerId;
              const conversationId =
                message.conversationId?._id || message.conversationId;

              const conversation = conversations.find(
                (item) => item._id === conversationId,
              );

              const messageTime = message.starredAt || message.createdAt;

              const attachments = message.attachments || [];

             return (
               <div
                 key={message._id}
                 onClick={() => {
                   if (conversation) {
                     
                     // Open the conversation and pass the exact starred message ID
                     onSelectConversation(conversation, message._id);
                     setShowStarred(false);
                     setSearch("");
                   }
                 }}
                 className={`border-b border-gray-100 px-3 py-4 transition ${
                   conversation ? "cursor-pointer hover:bg-gray-50" : ""
                 }`}
               >
                 {/* Sender information and original message time */}
                 <div className="mb-3 flex items-center justify-between gap-2">
                   <div className="flex min-w-0 items-center gap-1 text-sm">
                     <span className="truncate font-semibold text-gray-800">
                       {message.direction === "outgoing"
                         ? "You"
                         : customer?.name ||
                           customer?.phoneNumber ||
                           "Customer"}
                     </span>

                     <span className="shrink-0 text-gray-400">›</span>

                     <span className="truncate text-gray-700">
                       {message.direction === "outgoing"
                         ? customer?.name || customer?.phoneNumber || "Customer"
                         : "You"}
                     </span>
                   </div>

                   <span className="shrink-0 text-xs text-gray-500">
                     {message.createdAt
                       ? new Date(message.createdAt).toLocaleTimeString(
                           "en-IN",
                           {
                             hour: "numeric",
                             minute: "2-digit",
                           },
                         )
                       : ""}
                   </span>
                 </div>

                 {/* Original WhatsApp message bubble */}
                 <MessageBubble
                   message={message}
                   onStar={(selectedMessage) => {
                     toggleStarMessage(selectedMessage._id);
                   }}
                 />
               </div>
             );
            })
          )
        ) : isLoading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="flex animate-pulse gap-3">
                <div className="h-11 w-11 rounded-full bg-gray-200" />

                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-2/3 rounded bg-gray-200" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="p-6 text-center">
            <p className="text-sm text-red-600">
              Failed to load conversations.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 text-sm font-medium text-gray-900 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <MessageSquare size={32} className="text-gray-300" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              {search ? "No matching conversations" : "No conversations yet"}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {search
                ? "Try searching with another name or phone number."
                : "New customer messages will appear here."}
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation._id}
              conversation={conversation}
              isSelected={selectedConversationId === conversation._id}
              onClick={() => onSelectConversation(conversation)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default ConversationList;
