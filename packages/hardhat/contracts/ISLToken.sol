// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

/**
 * @title InSecLab Token (ISL)
 * @notice ERC-20 token đầy đủ 9 thành phần (GĐ2: metadata, supply, balanceOf, transfer; GĐ3: approve, allowance, transferFrom).
 */
contract ISLToken {
    string public constant name = "InSecLab Token";
    string public constant symbol = "ISL";
    uint8 public constant decimals = 18;
    string public constant standard = "InSecLab Token v1.0";

    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    error InvalidSender(address sender);
    error InvalidReceiver(address receiver);
    error InvalidSpender(address spender);
    error InsufficientBalance(address sender, uint256 balance, uint256 needed);
    error InsufficientAllowance(address spender, uint256 allowance, uint256 needed);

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

    /**
     * @notice Cấp hạn mức chi tiêu cho bên thứ 3 (spender) được phép thay mặt gọi transferFrom.
     * @param spender Địa chỉ được ủy quyền (không được là địa chỉ 0).
     * @param value Hạn mức token tối đa được chi tiêu.
     * @return success Trả về true khi cấp quyền thành công.
     */
    function approve(address spender, uint256 value) external returns (bool success) {
        if (spender == address(0)) {
            revert InvalidSpender(address(0));
        }

        allowance[msg.sender][spender] = value;

        emit Approval(msg.sender, spender, value);
        return true;
    }

    /**
     * @notice Chuyển token thay mặt chủ sở hữu dựa trên hạn mức đã được ủy quyền qua approve.
     * @param from Địa chỉ ví chủ sở hữu token (không được là địa chỉ 0).
     * @param to Địa chỉ ví người nhận (không được là địa chỉ 0).
     * @param value Số lượng token cần chuyển.
     * @return success Trả về true khi chuyển ủy quyền thành công.
     */
    function transferFrom(address from, address to, uint256 value) external returns (bool success) {
        if (from == address(0)) {
            revert InvalidSender(address(0));
        }
        if (to == address(0)) {
            revert InvalidReceiver(address(0));
        }

        uint256 currentAllowance = allowance[from][msg.sender];
        if (currentAllowance < value) {
            revert InsufficientAllowance(msg.sender, currentAllowance, value);
        }

        uint256 fromBalance = balanceOf[from];
        if (fromBalance < value) {
            revert InsufficientBalance(from, fromBalance, value);
        }

        if (currentAllowance != type(uint256).max) {
            unchecked {
                allowance[from][msg.sender] = currentAllowance - value;
            }
        }

        unchecked {
            balanceOf[from] = fromBalance - value;
        }
        balanceOf[to] += value;

        emit Transfer(from, to, value);
        return true;
    }
}
