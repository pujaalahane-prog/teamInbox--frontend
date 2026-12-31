import api from "./api";

export const whatsappService = {
  // Get all conversations
  getConversations: async (params = {}) => {
    const response = await api.get("/whatsapp/conversations", {
      params,
    });

    return response.data;
  },

  // Get conversation message history
  getMessages: async (conversationId, params = {}) => {
    const response = await api.get(
      `/whatsapp/conversations/${conversationId}/messages`,
      { params },
    );

    return response.data;
  },

  // Mark individual message as read
  markConversationAsRead: async (conversationId) => {
    const response = await api.patch(
      `/whatsapp/conversations/${conversationId}/read-all`,
    );
    return response.data;
  },

  // Get employee unread count
  getUnreadCount: async () => {
    const response = await api.get("/whatsapp/unread-count");

    return response.data;
  },

  // Send WhatsApp message
  sendMessage: async (data) => {
    const response = await api.post("/whatsapp/send-message", data);

    return response.data;
  },

  // Send WhatsApp media attachment using FormData
  sendMediaMessage: async (formData) => {
    const response = await api.post("/whatsapp/send-media", formData, {
      // Axios will handle the multipart boundary automatically
      headers: {
        "Content-Type": undefined,
      },
    });

    return response.data;
  },
  // Star or Unstar a WhatsApp message
  toggleStarMessage: async (messageId) => {
    const response = await api.patch(`/whatsapp/messages/${messageId}/star`);

    return response.data;
  },

  // Get all starred WhatsApp messages
  getStarredMessages: async (params = {}) => {
    const response = await api.get("/whatsapp/starred-messages", {
      params,
    });

    return response.data;
  },
};
