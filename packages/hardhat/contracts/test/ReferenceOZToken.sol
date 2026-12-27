// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title ReferenceOZToken
 * @notice Hợp đồng tham chiếu chỉ dùng trong Unit Test để đối chiếu hành vi ISLToken với chuẩn OpenZeppelin ERC20 v5.
 */
contract ReferenceOZToken is ERC20 {
    constructor(uint256 initialSupply) ERC20("InSecLab Token", "ISL") {
        _mint(msg.sender, initialSupply);
    }
}
