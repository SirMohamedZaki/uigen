"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export type ProviderType = "anthropic" | "google" | "mock";

const PROVIDERS: {
  id: ProviderType;
  name: string;
  description: string;
  badge?: string;
}[] = [
  {
    id: "anthropic",
    name: "Claude (Anthropic)",
    description: "Requires ANTHROPIC_API_KEY in .env",
    badge: "Recommended",
  },
  {
    id: "google",
    name: "Gemini (Google AI)",
    description: "Requires GOOGLE_GENERATIVE_AI_API_KEY in .env",
    badge: "Free tier",
  },
  {
    id: "mock",
    name: "Demo mode",
    description: "No API key needed — generates static example components",
  },
];

interface ProviderSelectorProps {
  open: boolean;
  currentProvider: ProviderType;
  onSelect: (provider: ProviderType) => void;
}

export function ProviderSelector({
  open,
  currentProvider,
  onSelect,
}: ProviderSelectorProps) {
  const [selected, setSelected] = useState<ProviderType>(currentProvider);

  const handleConfirm = () => {
    onSelect(selected);
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Choose AI Provider</DialogTitle>
          <DialogDescription>
            Select which AI provider to use for generating components.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 py-2">
          {PROVIDERS.map((provider) => (
            <button
              key={provider.id}
              onClick={() => setSelected(provider.id)}
              className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                selected === provider.id
                  ? "border-neutral-900 bg-neutral-50"
                  : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50/50"
              }`}
            >
              <div
                className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                  selected === provider.id
                    ? "border-neutral-900 bg-neutral-900"
                    : "border-neutral-300"
                }`}
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-neutral-900">
                    {provider.name}
                  </span>
                  {provider.badge && (
                    <span className="text-xs px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 font-medium">
                      {provider.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {provider.description}
                </p>
              </div>
            </button>
          ))}
        </div>
        <Button className="w-full" onClick={handleConfirm}>
          Confirm
        </Button>
      </DialogContent>
    </Dialog>
  );
}
