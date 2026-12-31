import { Reply, Copy, Smile, Forward, Pin, Star, Trash2 } from "lucide-react";
// WhatsApp-style message action menu
// Displays all available actions for the selected message.
function MessageActionMenu({
  message,
  onReply,
  onCopy,
  onReact,
  onForward,
  onPin,
  onStar,
  onDelete,
  onClose,
}) {
  // Menu actions with their respective icons and click handlers
  const menuItems = [
    {
      label: "Reply",
      icon: Reply,
      onClick: () => onReply?.(message),
    },
    {
      label: "Copy",
      icon: Copy,
      onClick: () => onCopy?.(message),
    },
    {
      label: "React",
      icon: Smile,
      onClick: () => onReact?.(message),
    },
    {
      label: "Forward",
      icon: Forward,
      onClick: () => onForward?.(message),
    },
    {
      label: message?.isPinned ? "Unpin" : "Pin",
      icon: Pin,
      onClick: () => onPin?.(message),
    },
    {
      label: message?.isStarred ? "Unstar" : "Star",
      icon: Star,
      onClick: () => onStar?.(message),
    },
    {
      label: "Delete",
      icon: Trash2,
      onClick: () => onDelete?.(message),
      danger: true,
    },
  ];

  // Execute selected action and close the menu
  const handleActionClick = (action) => {
    action();
    onClose?.();
  };

  return (
    <div
      role="menu"
      aria-label="Message actions"
      className="absolute right-0 bottom-full z-50 mb-2 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white py-2 shadow-xl"
    >
      {menuItems.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            onClick={() => handleActionClick(item.onClick)}
            className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition ${
              item.danger
                ? "text-red-600 hover:bg-red-50"
                : "text-gray-800 hover:bg-gray-100"
            }`}
          >
            <Icon size={19} strokeWidth={1.8} />

            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default MessageActionMenu;
