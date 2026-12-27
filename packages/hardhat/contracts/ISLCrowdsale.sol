// SPDX-License-Identifier: MIT
pragma solidity >=0.8.20 <0.9.0;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title ISLCrowdsale
 * @notice Hợp đồng bán InSecLab Token (ISL) bằng ETH theo tỷ giá cố định (Giai đoạn 6 — ADR-003).
 * @dev Tách biệt hoàn toàn khỏi ISLToken, áp dụng Checks-Effects-Interactions, SafeERC20 và ReentrancyGuard.
 */
contract ISLCrowdsale is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable token;
    uint256 public immutable rate;
    uint256 public weiRaised;

    event TokensPurchased(address indexed purchaser, uint256 weiPaid, uint256 tokensBought);
    event FundsWithdrawn(address indexed owner, uint256 amount);
    event UnsoldTokensRecovered(address indexed owner, uint256 amount);

    error InvalidTokenAddress();
    error InvalidRate();
    error ZeroEthSent();
    error InsufficientTokensAvailable(uint256 requested, uint256 available);
    error ZeroBalanceToWithdraw();
    error EthTransferFailed();

    /**
     * @param tokenAddress Địa chỉ hợp đồng ISLToken.
     * @param tokenRate Tỷ giá quy đổi (số ISL nhận được trên mỗi 1 ETH; ví dụ 1000 nghĩa là 1 ETH = 1.000 ISL).
     * @param initialOwner Địa chỉ ví quản trị có quyền rút ETH và thu hồi token dư.
     */
    constructor(address tokenAddress, uint256 tokenRate, address initialOwner) Ownable(initialOwner) {
        if (tokenAddress == address(0)) {
            revert InvalidTokenAddress();
        }
        if (tokenRate == 0) {
            revert InvalidRate();
        }

        token = IERC20(tokenAddress);
        rate = tokenRate;
    }

    /**
     * @notice Cho phép mua ISL trực tiếp khi gửi ETH vào địa chỉ hợp đồng.
     */
    receive() external payable {
        buyTokens();
    }

    /**
     * @notice Số lượng ISL còn lại trong kho bán của hợp đồng Crowdsale.
     */
    function tokensAvailable() public view returns (uint256) {
        return token.balanceOf(address(this));
    }

    /**
     * @notice Mua ISL bằng ETH gửi kèm theo tỷ giá `rate`.
     */
    function buyTokens() public payable nonReentrant {
        if (msg.value == 0) {
            revert ZeroEthSent();
        }

        uint256 tokenAmount = msg.value * rate;
        uint256 available = token.balanceOf(address(this));
        if (tokenAmount > available) {
            revert InsufficientTokensAvailable(tokenAmount, available);
        }

        weiRaised += msg.value;

        token.safeTransfer(msg.sender, tokenAmount);
        emit TokensPurchased(msg.sender, msg.value, tokenAmount);
    }

    /**
     * @notice Cho phép chủ sở hữu (owner) rút toàn bộ ETH đã huy động về ví quản trị.
     */
    function withdrawFunds() external onlyOwner nonReentrant {
        uint256 balance = address(this).balance;
        if (balance == 0) {
            revert ZeroBalanceToWithdraw();
        }

        (bool sent, ) = payable(owner()).call{ value: balance }("");
        if (!sent) {
            revert EthTransferFailed();
        }

        emit FundsWithdrawn(owner(), balance);
    }

    /**
     * @notice Cho phép chủ sở hữu thu hồi lượng ISL chưa bán hết khi kết thúc đợt mở bán.
     * @param amount Số lượng token muốn thu hồi (theo đơn vị nhỏ nhất).
     */
    function recoverUnsoldTokens(uint256 amount) external onlyOwner nonReentrant {
        uint256 available = token.balanceOf(address(this));
        if (amount > available) {
            revert InsufficientTokensAvailable(amount, available);
        }

        token.safeTransfer(owner(), amount);
        emit UnsoldTokensRecovered(owner(), amount);
    }
}
