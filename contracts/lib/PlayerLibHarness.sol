// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

import "./PlayerLib.sol";

contract PlayerLibHarness {
    function calculateBirthPower(
        uint32 holdTime,
        uint16 powerPerHour,
        uint16 birthPowerStart,
        uint16 maxPower
    ) external pure returns (uint16) {
        return PlayerLib.calculateBirthPower(
            holdTime,
            powerPerHour,
            birthPowerStart,
            maxPower
        );
    }

    function capPower(
        uint16 currentPower,
        uint256 powerToAdd,
        uint16 maxPower
    ) external pure returns (uint16) {
        return PlayerLib.capPower(currentPower, powerToAdd, maxPower);
    }
}
