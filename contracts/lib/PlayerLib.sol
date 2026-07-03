// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.10;

library PlayerLib {
    function calculateBirthPower(
        uint32 holdTime,
        uint16 powerPerHour,
        uint16 birthPowerStart,
        uint16 maxPower
    ) internal pure returns (uint16) {
        uint32 timeHours = holdTime / (1 hours);
        uint16 calculatedPower = uint16(uint32(powerPerHour) * timeHours + birthPowerStart);
        return calculatedPower > maxPower ? maxPower : calculatedPower;
    }

    function capPower(
        uint16 currentPower,
        uint256 powerToAdd,
        uint16 maxPower
    ) internal pure returns (uint16) {
        if (currentPower + uint16(powerToAdd) > maxPower) {
            return maxPower;
        }
        return currentPower + uint16(powerToAdd);
    }
}
