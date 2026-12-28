import { MessageCircle } from "lucide-react";

function ConversationItem({ conversation, isSelected, onClick }) {
  const customer = conversation.customerId;

  const customerName =
    customer?.name || customer?.phoneNumber || "Unknown Customer";

  const lastMessage = conversation.lastMessage || "No messages yet";

  const unreadCount = conversation.unreadCount || 0;

  const formattedTime = conversation.lastMessageAt
    ? new Date(conversation.lastMessageAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-start gap-3 p-4 text-left border-b border-gray-100 transition-colors ${
        isSelected ? "bg-gray-100" : "bg-white hover:bg-gray-50"
      }`}
    >
      <div className="h-11 w-11 shrink-0 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
        {customer?.profilePicture ? (
          <img
            src={customer.profilePicture}
            alt={customerName}
            className="h-full w-full object-cover"
          />
        ) : (
          <MessageCircle size={20} className="text-gray-500" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-sm font-semibold text-gray-900">
            {customerName}
          </h3>

          <span className="shrink-0 text-[11px] text-gray-400">
            {formattedTime}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="truncate text-xs text-gray-500">{lastMessage}</p>

          {unreadCount > 0 && (
            <span className="shrink-0 min-w-5 h-5 px-1 rounded-full bg-green-600 text-white text-[10px] font-semibold flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-[11px] text-gray-400">
          {customer?.phoneNumber || ""}
        </p>
      </div>
    </button>
  );
}

export default ConversationItem;
