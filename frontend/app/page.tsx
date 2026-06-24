"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useEffect, useState } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWatchContractEvent,
  useWriteContract,
} from "wagmi";
import { sepolia } from "wagmi/chains";

import { COUNTER_ABI, COUNTER_ADDRESS } from "@/lib/contract";
import { decodeContractError, relativeTime, truncateAddress } from "@/lib/utils";

type WriteFn = "increment" | "decrement" | "reset";

const ACTION_LABELS: Record<WriteFn, string> = {
  increment: "Increment",
  decrement: "Decrement",
  reset: "Reset",
};

type CountEvent = {
  key: string;
  newCount: bigint;
  changedBy: `0x${string}`;
  timestamp: number;
};

export default function Home() {
  const { address, isConnected, chainId } = useAccount();
  const wrongNetwork = isConnected && chainId !== sepolia.id;

  // --- Reads -------------------------------------------------------------
  const {
    data: count,
    refetch: refetchCount,
    isLoading: countLoading,
  } = useReadContract({
    address: COUNTER_ADDRESS,
    abi: COUNTER_ABI,
    functionName: "getCount",
  });

  const { data: owner } = useReadContract({
    address: COUNTER_ADDRESS,
    abi: COUNTER_ABI,
    functionName: "owner",
  });

  const isOwner =
    !!address && !!owner && address.toLowerCase() === owner.toLowerCase();

  // --- Writes ------------------------------------------------------------
  const [activeFn, setActiveFn] = useState<WriteFn | null>(null);

  const {
    writeContract,
    data: hash,
    isPending,
    error: writeError,
    reset: resetWrite,
  } = useWriteContract();

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    error: receiptError,
  } = useWaitForTransactionReceipt({ hash });

  const busy = isPending || isConfirming;

  function handleAction(fn: WriteFn) {
    resetWrite();
    setActiveFn(fn);
    writeContract({
      address: COUNTER_ADDRESS,
      abi: COUNTER_ABI,
      functionName: fn,
    });
  }

  // Auto-refresh the count once a transaction we sent is confirmed.
  useEffect(() => {
    if (isConfirmed) {
      void refetchCount();
    }
  }, [isConfirmed, refetchCount]);

  // --- Live event feed ---------------------------------------------------
  const [events, setEvents] = useState<CountEvent[]>([]);

  useWatchContractEvent({
    address: COUNTER_ADDRESS,
    abi: COUNTER_ABI,
    eventName: "CountChanged",
    onLogs(logs) {
      const incoming: CountEvent[] = logs.flatMap((log) => {
        const { newCount, changedBy } = log.args;
        if (newCount === undefined || changedBy === undefined) return [];
        return [
          {
            key: `${log.transactionHash ?? "pending"}-${log.logIndex ?? 0}`,
            newCount,
            changedBy,
            timestamp: Date.now(),
          },
        ];
      });

      setEvents((prev) => {
        const merged = [...incoming.reverse(), ...prev];
        const seen = new Set<string>();
        const unique = merged.filter((e) => {
          if (seen.has(e.key)) return false;
          seen.add(e.key);
          return true;
        });
        return unique.slice(0, 5);
      });

      // Someone (maybe another user) changed the count — keep it fresh.
      void refetchCount();
    },
  });

  // Tick so relative timestamps in the feed stay current.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  // --- Status banner (derived from hook state) ---------------------------
  const errorMessage = writeError
    ? decodeContractError(writeError)
    : receiptError
      ? decodeContractError(receiptError)
      : null;

  let status: { tone: "success" | "error" | "info"; message: string } | null =
    null;
  if (errorMessage) {
    status = { tone: "error", message: errorMessage };
  } else if (isConfirmed && activeFn) {
    status = {
      tone: "success",
      message: `${ACTION_LABELS[activeFn]} confirmed on-chain.`,
    };
  } else if (isConfirming) {
    status = { tone: "info", message: "Confirming transaction on-chain…" };
  } else if (isPending) {
    status = {
      tone: "info",
      message: "Waiting for confirmation in your wallet…",
    };
  }

  const actionsDisabled = !isConnected || wrongNetwork || busy;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <h1 className="text-lg font-semibold tracking-tight">Counter dApp</h1>
        <ConnectButton />
      </header>

      <main className="flex flex-1 flex-col items-center px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          {/* Wrong network prompt */}
          {wrongNetwork && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              <span>You&apos;re on the wrong network.</span>
              <ConnectButton.Custom>
                {({ openChainModal }) => (
                  <button
                    onClick={openChainModal}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600"
                  >
                    Switch to Sepolia
                  </button>
                )}
              </ConnectButton.Custom>
            </div>
          )}

          {/* Count card */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-center text-sm font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Current count
            </p>
            <p className="mt-2 text-center text-7xl font-bold tabular-nums">
              {countLoading ? (
                <span className="text-zinc-300 dark:text-zinc-700">…</span>
              ) : (
                (count?.toString() ?? "—")
              )}
            </p>

            <div className="mt-6 space-y-1 text-center text-xs text-zinc-500 dark:text-zinc-400">
              <p>
                You:{" "}
                <span className="font-mono">
                  {isConnected ? truncateAddress(address) : "not connected"}
                </span>
                {isOwner && (
                  <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    owner
                  </span>
                )}
              </p>
              <p>
                Owner:{" "}
                <span className="font-mono">
                  {owner ? truncateAddress(owner) : "…"}
                </span>
              </p>
            </div>
          </section>

          {/* Action buttons */}
          <div className="grid grid-cols-3 gap-3">
            <ActionButton
              label="Increment"
              tone="primary"
              disabled={actionsDisabled}
              busy={busy && activeFn === "increment"}
              onClick={() => handleAction("increment")}
            />
            <ActionButton
              label="Decrement"
              tone="neutral"
              disabled={actionsDisabled}
              busy={busy && activeFn === "decrement"}
              onClick={() => handleAction("decrement")}
            />
            <ActionButton
              label="Reset"
              tone="danger"
              disabled={actionsDisabled || !isOwner}
              busy={busy && activeFn === "reset"}
              onClick={() => handleAction("reset")}
            />
          </div>

          {!isConnected && (
            <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              Connect your wallet to interact with the counter.
            </p>
          )}
          {isConnected && !isOwner && (
            <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
              Only the owner can reset the counter.
            </p>
          )}

          {/* Status banner */}
          {status && (
            <div
              role="status"
              className={
                "rounded-xl border px-4 py-3 text-sm " +
                (status.tone === "success"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
                  : status.tone === "error"
                    ? "border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-200"
                    : "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300")
              }
            >
              <span className="inline-flex items-center gap-2">
                {status.tone === "info" && <Spinner />}
                {status.message}
              </span>
            </div>
          )}

          {/* Event feed */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-sm font-semibold">Recent activity</h2>
            {events.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                No events yet — changes will appear here live.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {events.map((event) => (
                  <li
                    key={event.key}
                    className="flex items-center justify-between rounded-lg border border-zinc-100 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-800/40"
                  >
                    <span>
                      <span className="font-mono">
                        {truncateAddress(event.changedBy)}
                      </span>{" "}
                      set count to{" "}
                      <span className="font-semibold tabular-nums">
                        {event.newCount.toString()}
                      </span>
                    </span>
                    <span className="text-zinc-400">
                      {relativeTime(event.timestamp, now)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function ActionButton({
  label,
  tone,
  disabled,
  busy,
  onClick,
}: {
  label: string;
  tone: "primary" | "neutral" | "danger";
  disabled: boolean;
  busy: boolean;
  onClick: () => void;
}) {
  const toneClasses = {
    primary:
      "bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200",
    neutral:
      "bg-zinc-200 text-zinc-900 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700",
    danger:
      "bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500",
  } as const;

  return (
    <button
      onClick={onClick}
      disabled={disabled || busy}
      className={
        "flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 " +
        toneClasses[tone]
      }
    >
      {busy ? (
        <>
          <Spinner />
          Pending…
        </>
      ) : (
        label
      )}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}
