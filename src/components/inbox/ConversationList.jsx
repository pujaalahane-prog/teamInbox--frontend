import { useMemo, useState } from "react";
import { Search, MessageSquare, RefreshCw } from "lucide-react";

import { useConversations } from "../../hooks/useWhatsApp";
import ConversationItem from "./ConversationItem";

function ConversationList({ selectedConversationId, onSelectConversation }) {
  const [search, setSearch] = useState("");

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

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Conversations</h2>

            <p className="mt-1 text-xs text-gray-500">
              {conversations.length} conversations
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            title="Refresh conversations"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          </button>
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
            placeholder="Search name, phone or message..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none transition focus:border-gray-400 focus:bg-white"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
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
