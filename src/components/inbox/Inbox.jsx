import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, MessageCircle } from "lucide-react";

import { authService } from "../../services/authService";
import ConversationList from "../../components/inbox/ConversationList";
import ChatWindow from "../../components/inbox/ChatWindow";

function Inbox() {
  const navigate = useNavigate();

  const [selectedConversation, setSelectedConversation] = useState(null);
  // Store the message ID selected from Starred Messages
  const [targetMessageId, setTargetMessageId] = useState(null);
  const employee = authService.getCurrentEmployee();

  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

const handleSelectConversation = (conversation, messageId = null) => {
  setSelectedConversation(conversation);
  setTargetMessageId(messageId);
};

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-100">
      {/* Application Header */}
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-black p-2 text-white">
            <MessageCircle size={20} />
          </div>

          <div>
            <h1 className="text-lg font-bold text-gray-900">GPGS Connect</h1>
            <p className="hidden text-[11px] text-gray-500 sm:block">
              WhatsApp Shared Inbox
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-900">
              {employee?.name || "Employee"}
            </p>
            <p className="hidden text-xs text-gray-500 sm:block">
              {employee?.email}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Inbox */}
      {/* Main Inbox */}
      <main className="min-h-0 flex-1 overflow-hidden">
        <div className="flex h-full min-h-0 overflow-hidden border-t border-gray-200 bg-white">
          {/* Conversation Sidebar */}
          <aside
            className={`h-full w-full shrink-0 border-r border-gray-200 sm:w-[320px] md:w-[35%] lg:w-[380px] xl:w-[400px] ${
              selectedConversation ? "hidden sm:block" : "block"
            }`}
          >
            <ConversationList
              selectedConversationId={selectedConversation?._id}
              onSelectConversation={handleSelectConversation}
            />
          </aside>

          {/* Chat Section */}
          <section
            className={`h-full min-w-0 flex-1 ${
              selectedConversation ? "block" : "hidden sm:block"
            }`}
          >
            <ChatWindow
              conversation={selectedConversation}
              onBack={() => setSelectedConversation(null)}
              targetMessageId={targetMessageId}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default Inbox;
