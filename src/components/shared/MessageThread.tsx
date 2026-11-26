"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { api } from "@/lib/client-api";
import { Spinner } from "@/components/ui/kit";
import { cn, formatDateTime } from "@/lib/utils";

export type ThreadMessage = { _id: string; body: string; createdAt: string; mine: boolean; senderName: string; readAt?: string | null };

/** Database-backed conversation view with send box. Polls every 30s while open (no WebSockets needed). */
export function MessageThread({ loadUrl, sendUrl, map, emptyText }: { loadUrl: string; sendUrl: string; map: (raw: unknown) => ThreadMessage[]; emptyText: string }) {
  const [messages, setMessages] = useState<ThreadMessage[] | null>(null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api(loadUrl)
        .then((raw) => alive && setMessages(map(raw)))
        .catch((e) => alive && toast.error((e as Error).message));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show the loading state when switching conversations
    setMessages(null);
    load();
    const t = setInterval(load, 30000);
    return () => {
      alive = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadUrl]);

  useEffect(() => end.current?.scrollIntoView({ block: "end" }), [messages]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;
    setSending(true);
    try {
      await api(sendUrl, { body: { body: text } });
      setBody("");
      setMessages(map(await api(loadUrl)));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex h-[min(70dvh,640px)] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto bg-mist/60 p-4 sm:p-5" aria-live="polite">
        {messages === null ? (
          <div className="space-y-3">
            <div className="skeleton h-14 w-2/3" />
            <div className="skeleton ml-auto h-14 w-1/2" />
          </div>
        ) : messages.length === 0 ? (
          <p className="pt-10 text-center text-sm text-muted">{emptyText}</p>
        ) : (
          messages.map((m) => (
            <div key={m._id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
              <div className={cn("max-w-[85%] rounded-xl px-4 py-2.5 shadow-sm sm:max-w-[70%]", m.mine ? "rounded-br-sm bg-navy text-white" : "rounded-bl-sm border border-line bg-white text-ink")}>
                <p className={cn("text-[11px] font-semibold", m.mine ? "text-slate-300" : "text-brand-red")}>{m.senderName}</p>
                <p className="whitespace-pre-line break-words text-sm">{m.body}</p>
                <p className={cn("mt-1 text-[10px]", m.mine ? "text-slate-300" : "text-muted")}>{formatDateTime(m.createdAt)}</p>
              </div>
            </div>
          ))
        )}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-line bg-white p-3">
        <textarea
          aria-label="Type a message"
          rows={2}
          maxLength={5000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
          placeholder="Write a message... (Enter to send, Shift+Enter for a new line)"
          className="field resize-none"
        />
        <button className="btn-red !px-4 !py-3" disabled={sending || !body.trim()} aria-label="Send message">
          {sending ? <Spinner /> : <Send className="size-4" />}
        </button>
      </form>
    </div>
  );
}
