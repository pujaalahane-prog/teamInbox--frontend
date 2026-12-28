import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, MessageCircle, Volume2, VolumeX } from "lucide-react";

import { authService } from "../../services/authService";
import { socketService } from "../../services/socketService";
import { whatsappKeys } from "../../hooks/useWhatsApp";

// Import notification sound functions
import {
  enableNotificationSound,
  playNotificationSound,
} from "../../utils/notificationSound";

import ConversationList from "../../components/inbox/ConversationList";
import ChatWindow from "../../components/inbox/ChatWindow";

function Inbox() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Restore the employee's saved notification preference
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorage.getItem("gpgs_notification_sound") === "true",
  );

  // Track whether browser audio has been activated in this session
  const [audioReady, setAudioReady] = useState(false);

  // Keep sound preference accessible inside the socket event
  const soundEnabledRef = useRef(soundEnabled);

  // Keep audio activation status accessible inside the socket event
  const audioReadyRef = useRef(false);

  // Store recently received message IDs to prevent duplicate sounds
  const playedMessageIdsRef = useRef(new Set());

  // Keep refs synchronized with React state
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Socket.IO Realtime Connection
  useEffect(() => {
    const socket = socketService.connect();

    if (!socket) return;

    // Handle newly received WhatsApp messages
    const handleNewMessage = (payload) => {
      console.log("New WhatsApp Message Received:", payload);

      // Play sound only when notifications are enabled and audio is ready
      const messageId =
        payload?.messageId || payload?._id || payload?.message?._id;

      if (
        soundEnabledRef.current &&
        audioReadyRef.current &&
        messageId &&
        !playedMessageIdsRef.current.has(messageId)
      ) {
        // Remember this message to prevent duplicate notification sounds
        playedMessageIdsRef.current.add(messageId);

        // Play the notification sound
        playNotificationSound();
      }

      // Refresh conversation list automatically
      queryClient.invalidateQueries({
        queryKey: whatsappKeys.conversations(),
      });

      // Refresh unread count
      queryClient.invalidateQueries({
        queryKey: whatsappKeys.unreadCount(),
      });

      // Refresh selected conversation messages
      if (payload?.conversationId) {
        queryClient.invalidateQueries({
          queryKey: whatsappKeys.messages(payload.conversationId),
        });
      }
    };

    // Listen for incoming WhatsApp messages
    socket.on("new_message", handleNewMessage);

    return () => {
      // Remove the event listener during cleanup
      socket.off("new_message", handleNewMessage);

      // Disconnect the socket connection
      socketService.disconnect();
    };
  }, [queryClient]);

  // Enable or disable notification sound
  const handleToggleSound = async () => {
    // If sound is already active, turn it off
    if (soundEnabled && audioReady) {
      setSoundEnabled(false);
      soundEnabledRef.current = false;

      localStorage.setItem("gpgs_notification_sound", "false");
      return;
    }

    // Activate browser audio after the employee clicks the button
    const enabled = await enableNotificationSound();

    if (enabled) {
      setSoundEnabled(true);
      soundEnabledRef.current = true;

      setAudioReady(true);
      audioReadyRef.current = true;

      // Save the employee's notification preference
      localStorage.setItem("gpgs_notification_sound", "true");

      // Play a test sound to confirm activation
      playNotificationSound();
    } else {
      console.error("Unable to enable notification sound.");
    }
  };

  // Track the currently selected conversation
  const [selectedConversation, setSelectedConversation] = useState(null);

  // Get logged-in employee details
  const employee = authService.getCurrentEmployee();

  // Handle employee logout
  const handleLogout = () => {
    authService.logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-gray-100">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
        {/* Application Logo and Name */}
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-black p-2 text-white">
            <MessageCircle size={20} />
          </div>

          <h1 className="text-lg font-bold text-gray-900">GPGS Connect</h1>
        </div>

        {/* Employee Information and Actions */}
        <div className="flex items-center gap-3">
          {/* Notification Sound Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={
              soundEnabled && audioReady
                ? "Turn notification sound off"
                : "Enable notification sound"
            }
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
              soundEnabled && audioReady
                ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                : "border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            {soundEnabled && audioReady ? (
              <Volume2 size={17} />
            ) : (
              <VolumeX size={17} />
            )}

            <span className="hidden sm:inline">
              {soundEnabled && audioReady ? "Sound On" : "Enable Sound"}
            </span>
          </button>

          {/* Logged-in Employee Details */}
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-gray-900">
              {employee?.name || "Employee"}
            </p>

            <p className="text-xs text-gray-500">{employee?.email}</p>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm hover:bg-gray-100"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Inbox Layout */}
      <main className="min-h-0 flex-1 p-4">
        <div className="flex h-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Conversation List */}
          <aside
            className={`w-full shrink-0 border-r border-gray-200 sm:w-80 lg:w-96 ${
              selectedConversation ? "hidden sm:block" : "block"
            }`}
          >
            <ConversationList
              selectedConversationId={selectedConversation?._id}
              onSelectConversation={setSelectedConversation}
            />
          </aside>

          {/* Chat Window */}
          <section
            className={`min-w-0 flex-1 ${
              selectedConversation ? "block" : "hidden sm:block"
            }`}
          >
            <ChatWindow conversation={selectedConversation} />
          </section>
        </div>
      </main>
    </div>
  );
}

export default Inbox;
