"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useEffect,
} from "react";
import { useChat as useAIChat } from "@ai-sdk/react";
import { Message } from "ai";
import { useFileSystem } from "./file-system-context";
import { setHasAnonWork } from "@/lib/anon-work-tracker";

interface ChatContextProps {
  projectId?: string;
  initialMessages?: Message[];
  provider?: string;
}

interface ChatContextType {
  messages: Message[];
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  status: string;
  error: Error | undefined;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({
  children,
  projectId,
  initialMessages = [],
  provider,
}: ChatContextProps & { children: ReactNode }) {
  const { fileSystem, handleToolCall } = useFileSystem();

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    status,
    error,
  } = useAIChat({
    api: "/api/chat",
    initialMessages,
    body: {
      files: fileSystem.serialize(),
      projectId,
      provider,
    },
    onToolCall: ({ toolCall }) => {
      handleToolCall(toolCall);
    },
  });

  // Track anonymous work
  useEffect(() => {
    if (!projectId && messages.length > 0) {
      setHasAnonWork(messages, fileSystem.serialize());
    }
  }, [messages, fileSystem, projectId]);

  return (
    <ChatContext.Provider
      value={{
        messages,
        input,
        handleInputChange,
        handleSubmit,
        status,
        error,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}

export function parseErrorMessage(error: Error): string {
  const msg = error.message;
  if (msg.includes("credit balance is too low") || msg.includes("Your credit balance"))
    return "Your Anthropic API credit balance is too low. Please add credits at console.anthropic.com.";
  if (msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("exceeded your current quota"))
    return "API quota exceeded. You've hit the free tier limit. Please add billing at the provider's console or wait and try again.";
  if (msg.includes("401") || msg.includes("invalid_api_key") || msg.includes("API key"))
    return "Invalid API key. Please check your key in the .env file.";
  if (msg.includes("429"))
    return "Rate limit reached. Please wait a moment and try again.";
  return msg.split("\n")[0];
}