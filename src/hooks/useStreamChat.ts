import { useCallback } from "react";
import { useAtom } from "jotai";
import {
  chatErrorAtom,
  chatMessagesAtom,
  isStreamingAtom,
} from "@/atoms/chatAtoms";
import { useChats } from "./useChats";
import { useLoadApp } from "./useLoadApp";
import { selectedAppIdAtom } from "@/atoms/appAtoms";
import { useVersions } from "./useVersions";
import { useProposal } from "./useProposal";
import { useSearch } from "@tanstack/react-router";
import { useCountTokens } from "./useCountTokens";
import { useUserBudgetInfo } from "./useUserBudgetInfo";

declare const puter: any;

export function getRandomNumberId() {
  return Math.floor(Math.random() * 1_000_000_000_000_000);
}

export function useStreamChat({
  hasChatId = true,
}: { hasChatId?: boolean } = {}) {
  const [messages, setMessages] = useAtom(chatMessagesAtom);
  const [isStreaming, setIsStreaming] = useAtom(isStreamingAtom);
  const [error, setError] = useAtom(chatErrorAtom);
  const [selectedAppId] = useAtom(selectedAppIdAtom);
  const { refreshChats } = useChats(selectedAppId);
  const { refreshApp } = useLoadApp(selectedAppId);
  const { refreshVersions } = useVersions(selectedAppId);
  const { countTokens } = useCountTokens();
  const { refetchUserBudget } = useUserBudgetInfo();
  let chatId: number | undefined;

  if (hasChatId) {
    const { id } = useSearch({ from: "/chat" });
    chatId = id;
  }
  let { refreshProposal } = hasChatId ? useProposal(chatId) : useProposal();

  const streamMessage = useCallback(
    async ({ prompt, chatId }: { prompt: string; chatId: number }) => {
      if (!prompt.trim() || !chatId) {
        return;
      }

      setError(null);
      setIsStreaming(true);

      const newMessages = [
        ...messages,
        { role: "user", content: prompt, id: getRandomNumberId() },
      ];
      setMessages(newMessages);

      // Create a new message for the assistant's response
      const assistantMessageId = getRandomNumberId();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "",
          id: assistantMessageId,
          thinking: true,
        },
      ]);

      try {
        const history = newMessages.map((m) => ({
          role: m.role,
          content: m.content,
        }));
        const response = await puter.ai.chat(history, {
          model: "claude-sonnet-4",
          stream: true,
        });

        for await (const part of response) {
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages.find(
              (m) => m.id === assistantMessageId,
            );
            if (lastMessage && lastMessage.role === "assistant") {
              lastMessage.content += part?.text ?? "";
              lastMessage.thinking = false;
            }
            return newMessages;
          });
        }
      } catch (error) {
        console.error("Puter.ai error:", error.message);
        setError(error.message);
      } finally {
        setIsStreaming(false);
        refreshChats();
        refreshApp();
        refreshVersions();
        countTokens(chatId, "");
        refetchUserBudget();
        refreshProposal(chatId);
      }
    },
    [
      messages,
      setMessages,
      setIsStreaming,
      setError,
      refreshChats,
      refreshApp,
      refreshVersions,
      countTokens,
      refetchUserBudget,
      refreshProposal,
    ],
  );

  return {
    streamMessage,
    isStreaming,
    error,
    setError,
    setIsStreaming,
  };
}
