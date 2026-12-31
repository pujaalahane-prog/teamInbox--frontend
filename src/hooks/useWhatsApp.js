import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { whatsappService } from "../services/whatsappService";

// ========================================
// QUERY KEYS
// ========================================

export const whatsappKeys = {
  all: ["whatsapp"],

  conversations: () => [...whatsappKeys.all, "conversations"],

  conversationList: (params) => [...whatsappKeys.conversations(), params],

  messages: (conversationId) => [
    ...whatsappKeys.all,
    "messages",
    conversationId,
  ],

  unreadCount: () => [...whatsappKeys.all, "unread-count"],
};

// ========================================
// GET CONVERSATIONS
// ========================================

export const useConversations = (params = {}) => {
  return useQuery({
    queryKey: whatsappKeys.conversationList(params),
    queryFn: () => whatsappService.getConversations(params),
  });
};

// ========================================
// GET CONVERSATION MESSAGES
// ========================================

export const useConversationMessages = (conversationId, params = {}) => {
  return useQuery({
    queryKey: whatsappKeys.messages(conversationId),
    queryFn: () => whatsappService.getMessages(conversationId, params),
    enabled: Boolean(conversationId),
  });
};

// ========================================
// GET UNREAD COUNT
// ========================================

export const useUnreadCount = () => {
  return useQuery({
    queryKey: whatsappKeys.unreadCount(),
    queryFn: whatsappService.getUnreadCount,
  });
};
export const useMarkConversationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: whatsappService.markConversationAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: whatsappKeys.conversations(),
      });

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.unreadCount(),
      });
    },
  });
};
// ========================================
// MARK MESSAGE AS READ
// ========================================

export const useMarkMessageAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: whatsappService.markMessageAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: whatsappKeys.conversations(),
      });

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.unreadCount(),
      });
    },
  });
};

// ========================================
// SEND WHATSAPP MESSAGE
// ========================================

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: whatsappService.sendMessage,

    onSuccess: (response) => {
      const conversationId = response?.data?.conversationId;

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.conversations(),
      });

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.unreadCount(),
      });

      if (conversationId) {
        queryClient.invalidateQueries({
          queryKey: whatsappKeys.messages(conversationId),
        });
      }
    },
  });
};


// ========================================
// SEND WHATSAPP MEDIA ATTACHMENT
// ========================================

export const useSendMediaMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Upload selected attachment to backend
    mutationFn: whatsappService.sendMediaMessage,

    // Refresh inbox and message history after successful upload
    onSuccess: (response) => {
      const conversationId = response?.data?.conversationId;

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.conversations(),
      });

      queryClient.invalidateQueries({
        queryKey: whatsappKeys.unreadCount(),
      });

      if (conversationId) {
        queryClient.invalidateQueries({
          queryKey: whatsappKeys.messages(conversationId),
        });
      }
    },
  });
};
// ========================================
// STAR / UNSTAR WHATSAPP MESSAGE
// ========================================

export const useToggleStarMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // Call backend API to star or unstar message
    mutationFn: whatsappService.toggleStarMessage,

    // Refresh message history after star status changes
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: whatsappKeys.all,
      });
    },
  });
};



// Fetch all starred WhatsApp messages
export const useStarredMessages = (params = {}) => {
  return useQuery({
    queryKey: [...whatsappKeys.all, "starred-messages", params],
    queryFn: () => whatsappService.getStarredMessages(params),
  });
};