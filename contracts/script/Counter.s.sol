// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

import {Script} from "forge-std/Script.sol";
import {Counter} from "../src/Counter.sol";

contract DeployCounter is Script {
    // Counter public counter;

    // function setUp() public {}

    // function run() public {
    //     vm.startBroadcast();

    //     counter = new Counter();

    //     vm.stopBroadcast();
    // }
    function run() external returns (Counter) {
        vm.startBroadcast();
        Counter counter = new Counter();
        vm.stopBroadcast();
        return counter;
    }
}
