// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {Counter} from "../src/Counter.sol";

contract CounterTest is Test {
    Counter public counter;
    address alice = address(0x1);
    address bob = address(0x2);

    function setUp() public {
        vm.prank(alice);
        counter = new Counter();
    }

    function test_InitialCountIsZero() public view {
        assertEq(counter.getCount(), 0);
    }

    function test_Increment() public {
        counter.increment();
        assertEq(counter.getCount(), 1);
    }

    function test_DecrementRevertsAtZero() public {
        vm.expectRevert(Counter.CannotDecrementBelowZero.selector);
        counter.decrement();
    }

    function test_IncrementThenDecrement() public {
        counter.increment();
        counter.increment();
        counter.decrement();
        assertEq(counter.getCount(), 1);
    }

    function test_OnlyOwnerCanReset() public {
        counter.increment();
        vm.prank(bob);
        vm.expectRevert(Counter.NotOwner.selector);
        counter.reset();
    }

    function testFuzz_MultipleIncrements(uint8 times) public {
        for (uint256 i = 0; i < times; i++) {
            counter.increment();
        }

        assertEq(counter.getCount(), times);
    }
}
