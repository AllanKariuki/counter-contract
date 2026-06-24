### Get count
```bash
cast call $CONTRACT_ADDRESS "getCount()(uint256)" --rpc-url $SEPOLIA_RPC_URL
```

### Increment
```bash
cast send $CONTRACT_ADDRESS "increment()" --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY
```

### Decement
```bash
cast send $CONTRACT_ADDRESS "decrement()" --rpc-url $SEPOLIA_RPC_URL --private-key $PRIVATE_KEY
```

### wallet balance
```bash
cast balance $(cast wallet address --private-key $PRIVATE_KEY) --rpc-url $SEPOLIA_RPC_URL --ether
```