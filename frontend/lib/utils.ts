import { BaseError, ContractFunctionRevertedError } from "viem";

/**
 * Human-readable copy for the contract's custom errors.
 * Keyed by the Solidity error name as decoded by viem.
 */
const CUSTOM_ERROR_MESSAGES: Record<string, string> = {
  NotOwner: "Only the contract owner can perform this action.",
  CannotDecrementBelowZero:
    "The counter is already at zero — it can't be decremented any lower.",
};

/**
 * Turn a wagmi/viem write or receipt error into a friendly message,
 * decoding the contract's custom errors (NotOwner, CannotDecrementBelowZero)
 * and falling back to wallet-level messages (e.g. user rejected the request).
 */
export function decodeContractError(error: unknown): string {
  if (error instanceof BaseError) {
    const revertError = error.walk(
      (e) => e instanceof ContractFunctionRevertedError,
    );
    if (revertError instanceof ContractFunctionRevertedError) {
      const name = revertError.data?.errorName;
      if (name && name in CUSTOM_ERROR_MESSAGES) {
        return CUSTOM_ERROR_MESSAGES[name];
      }
      if (name) return `Reverted: ${name}`;
    }
    // Non-revert errors: user rejection, RPC issues, etc.
    return error.shortMessage || error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}

/** 0x1234…abcd */
export function truncateAddress(address?: string): string {
  if (!address) return "";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/** "just now" / "12s ago" / "3m ago" / "1h ago" */
export function relativeTime(from: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - from) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}
