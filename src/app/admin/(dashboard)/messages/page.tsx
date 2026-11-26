"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useApi } from "@/hooks/use-api";
import { EmptyState, PageHeader, SkeletonRows } from "@/components/ui/kit";
import { MessageThread, type ThreadMessage } from "@/components/shared/MessageThread";
import { ThreadList, type ThreadSummary } from "@/components/shared/ThreadList";

type AdminMsg = { _id: string; body: string; createdAt: string; fromAdmin: boolean; readAt: string | null; senderId: { name: string } | null };

export default function Page() {
  return (
    <Suspense fallback={<SkeletonRows />}>
      <MessagesAdmin />
    </Suspense>
  );
}

function MessagesAdmin() {
  const params = useSearchParams();
  const router = useRouter();
  const active = params.get("project");
  const { data, loading, reload } = useApi<ThreadSummary[]>("/api/admin/messages");
  const select = (id: string) => {
    router.replace(`/admin/messages?project=${id}`, { scroll: false });
    setTimeout(reload, 800);
  };
  const activeThread = data?.find((t) => t.projectId === active);

  return (
    <>
      <PageHeader title="Customer Messages" description="One conversation per customer project. Customers are notified by email when SMTP is configured." />
      {loading && !data ? (
        <SkeletonRows />
      ) : !data?.length ? (
        <EmptyState title="No active projects" message="Messages are organized by customer project. Create a customer project to start a conversation." />
      ) : (
        <div className="grid overflow-hidden rounded-lg border border-line bg-white shadow-card lg:grid-cols-[320px_1fr]">
          <aside className="max-h-[70dvh] overflow-y-auto border-b border-line lg:max-h-none lg:border-b-0 lg:border-r">
            <ThreadList threads={data} active={active} onSelect={select} />
          </aside>
          <section>
            {active ? (
              <>
                <header className="border-b border-line px-5 py-3">
                  <h2 className="font-display font-bold text-navy-deep">{activeThread?.title ?? "Conversation"}</h2>
                  {activeThread?.customers && <p className="text-xs text-muted">{activeThread.customers}</p>}
                </header>
                <MessageThread
                  loadUrl={`/api/admin/messages/${active}`}
                  sendUrl={`/api/admin/messages/${active}`}
                  emptyText="No messages yet. Send the first message to the customer."
                  map={(raw) =>
                    (raw as { messages: AdminMsg[] }).messages.map<ThreadMessage>((m) => ({
                      _id: m._id,
                      body: m.body,
                      createdAt: m.createdAt,
                      mine: m.fromAdmin,
                      senderName: m.fromAdmin ? `${m.senderId?.name ?? "Admin"} (MMD)` : (m.senderId?.name ?? "Customer"),
                    }))
                  }
                />
              </>
            ) : (
              <p className="p-10 text-center text-sm text-muted">Select a project conversation.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
