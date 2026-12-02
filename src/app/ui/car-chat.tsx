
'use client'

import * as React from "react";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Send } from "lucide-react";

import {
  submitAnalysis,
  VehicleReport,
} from "@/app/analyze/analyze-client";

import type {
  VehicleAnalysisInput,
  VehicleDecision,
} from "@/services/vehicleAnalysis";

type Message = {
  from: "ai" | "you";
  text: string;
};

type CarChatProps = {
  summary: string;
  email: string;
  kind: "url" | "manual";
  initialMessage: string;
  payload: VehicleAnalysisInput;
  onReset: () => void;
};

export function CarChat({
  summary,
  email,
  kind,
  initialMessage,
  payload,
  onReset,
}: CarChatProps) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [typing, setTyping] = React.useState(true);
  const [error, setError] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const [report, setReport] = React.useState<VehicleDecision | null>(null);
  const [analysisId, setAnalysisId] = React.useState("");

  const endRef = React.useRef<HTMLDivElement>(null);
  const startedRef = React.useRef(false);

  const runVehicleAnalysis = React.useCallback(async () => {
    setError("");
    setTyping(true);

    try {
      const result = await submitAnalysis(payload);

      setAnalysisId(result.analysisId);
      setReport(result.report);
    } catch (err) {
      console.error("Vehicle analysis failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "We couldn't complete the vehicle analysis. Please try again."
      );
    } finally {
      setTyping(false);
    }
  }, [payload]);

  // Start with CarPal's introduction and run the analysis.
  React.useEffect(() => {
    if (startedRef.current) return;

    startedRef.current = true;

    setMessages([
      {
        from: "ai",
        text: `Hi, I'm CarPal, your AI car-buying advisor. I have ${summary}. I'll help you evaluate this vehicle and understand its market value and potential risks.`,
      },
    ]);

    void runVehicleAnalysis();
  }, [summary, runVehicleAnalysis]);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [messages, typing, report, error]);

  return (
    <div className="border border-border bg-surface">
      {/* Chat header */}
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
        <div>
          <p className="font-display text-lg">CarPal</p>
          <p className="text-sm text-muted-foreground">
            Working for you, not the dealership
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="text-sm underline underline-offset-4 hover:text-primary"
        >
          Check another car
        </button>
      </div>

      {/* Conversation */}
      <div
        role="log"
        aria-live="polite"
        className="flex h-48 flex-col gap-3 overflow-y-auto p-4"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className="max-w-[95%] self-start bg-secondary px-4 py-3"
          >
            {message.text}
          </div>
        ))}

        {typing && (
          <div
            className="self-start bg-secondary px-4 py-3 text-muted-foreground"
            aria-label="CarPal is typing"
          >
            <span className="animate-pulse">Analyzing vehicle...</span>
          </div>
        )}

        {error && (
          <div className="self-start max-w-[95%] space-y-3 border border-destructive/30 p-4">
            <p className="text-sm text-destructive">{error}</p>

            <Button
              variant="outline"
              onClick={() => void runVehicleAnalysis()}
              disabled={typing}
            >
              Retry vehicle analysis
            </Button>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Vehicle report inside the chat */}
      {report && (
        <div className="border-t border-border p-4">
          <VehicleReport
            report={report}
            analysisId={analysisId}
            onReset={onReset}
          />
        </div>
      )}

      {/* Chat input - ready for agent integration */}
      <div className="border-t border-border p-4">
        <form
          className="flex gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            setDraft("");
          }}
        >
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask CarPal about this vehicle..."
            aria-label="Your message"
          />

          <Button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
          >
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
