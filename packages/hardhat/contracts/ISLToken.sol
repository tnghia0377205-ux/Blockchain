// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

/**
 * @title InSecLab Token (ISL)
 * @notice ERC-20 token lõi (Giai đoạn 2: metadata, tổng cung cố định, số dư và chuyển khoản trực tiếp).
 */
contract ISLToken {
    string public constant name = "InSecLab Token";
    string public constant symbol = "ISL";
    uint8 public constant decimals = 18;
    string public constant standard = "InSecLab Token v1.0";

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 value);

    error InvalidReceiver(address receiver);
    error InsufficientBalance(address sender, uint256 balance, uint256 needed);

    /**
     * @notice Khởi tạo tổng cung cố định và cấp toàn bộ cho ví triển khai (admin).
     * @param initialSupply Tổng cung ban đầu (tính theo đơn vị nhỏ nhất với 18 decimals).
     */
    constructor(uint256 initialSupply) {
        totalSupply = initialSupply;
        balanceOf[msg.sender] = initialSupply;
        emit Transfer(address(0), msg.sender, initialSupply);
    }

    /**
     * @notice Chuyển trực tiếp một lượng token từ người gọi hàm sang địa chỉ đích.
     * @param to Địa chỉ ví người nhận (không được là địa chỉ 0).
     * @param value Số lượng token cần chuyển (theo đơn vị nhỏ nhất).
     * @return success Trả về true khi giao dịch thành công.
     */
    function transfer(address to, uint256 value) external returns (bool success) {
        if (to == address(0)) {
            revert InvalidReceiver(address(0));
        }

        uint256 senderBalance = balanceOf[msg.sender];
        if (senderBalance < value) {
            revert InsufficientBalance(msg.sender, senderBalance, value);
        }

        unchecked {
            balanceOf[msg.sender] = senderBalance - value;
        }
        balanceOf[to] += value;

        emit Transfer(msg.sender, to, value);
        return true;
    }
}
