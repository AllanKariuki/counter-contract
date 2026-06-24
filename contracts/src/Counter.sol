// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.24;

contract Counter {
    //state stored on-chain
    uint256 private count;

    // setting the owner once in the constructor then read only (cheaper than storage)
    address public immutable owner;

    //event: emitted logs that the frontend and indexers can subscribe to
    event CountChanged(uint256 newCount, address changedBy);
    event CounterReset(address resetBy);

    //error: custom errors (cheaper than require strings)
    error NotOwner();
    error CannotDecrementBelowZero();

    constructor() {
        owner = msg.sender;
    }

    // modifier: reusable access control
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    function increment() external {
        count += 1;
        emit CountChanged(count, msg.sender);
    }

    function decrement () external {
        if (count == 0) revert CannotDecrementBelowZero();
        count -= 1;
        emit CountChanged(count, msg.sender);
    }

    function reset() external onlyOwner {
        count = 0;
        emit CounterReset(msg.sender);
    }

    // external view: read function, costs no gas when called from off-chain
    function getCount() external view returns (uint256) {
        return count;
    }
}
