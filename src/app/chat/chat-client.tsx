
'use client'

import * as React from "react";
import Link from "next/link";
import { CarChat } from "@/app/ui/car-chat";
import type { VehicleAnalysisInput } from "@/services/vehicleAnalysis";

type ChatSession = {
  summary: string;
  email: string;
  kind: "url" | "manual";
  initialMessage: string;
  payload: VehicleAnalysisInput;
};

export default function ChatClient() {
  const [session, setSession] = React.useState<ChatSession | null>(null);

  React.useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem("carpal-chat");

      if (saved) {
        setSession(JSON.parse(saved) as ChatSession);
      }
    } catch {
      setSession(null);
    }
  }, []);

  return (
    <section className="py-16 md:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mt-8">
          {session ? (
            <CarChat
              summary={session.summary}
              email={session.email}
              kind={session.kind}
              initialMessage={session.initialMessage}
              payload={session.payload}
              onReset={() => {
                window.sessionStorage.removeItem("carpal-chat");
                window.location.href = "/analyze";
              }}
            />
          ) : (
            <p>
              No active chat session.{" "}
              <Link href="/analyze" className="underline">
                Start a vehicle analysis
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
