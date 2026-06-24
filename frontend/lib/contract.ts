/**
 * Counter contract address + ABI.
 *
 * The address is read from the `NEXT_PUBLIC_CONTRACT_ADDRESS` env var, falling
 * back to the address recorded in the Foundry deploy broadcast. Replace the
 * fallback (or set the env var in `.env.local`) if you redeploy.
 */
export const COUNTER_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ??
  "0xf52ff22cbab55b2a776bc2fedaeb88bbffda8149") as `0x${string}`;

// `as const` is required so wagmi/viem can infer argument and return types
// (e.g. `getCount` -> bigint, event args, custom error names) from the ABI.
export const COUNTER_ABI = [
  {
    type: "constructor",
    inputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "getCount",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "increment",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "decrement",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "reset",
    inputs: [],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "event",
    name: "CountChanged",
    inputs: [
      { name: "newCount", type: "uint256", indexed: false },
      { name: "changedBy", type: "address", indexed: false },
    ],
    anonymous: false,
  },
  {
    type: "event",
    name: "CounterReset",
    inputs: [{ name: "resetBy", type: "address", indexed: false }],
    anonymous: false,
  },
  {
    type: "error",
    name: "NotOwner",
    inputs: [],
  },
  {
    type: "error",
    name: "CannotDecrementBelowZero",
    inputs: [],
  },
] as const;
