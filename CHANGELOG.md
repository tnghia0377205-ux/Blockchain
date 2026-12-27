# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/), phiên bản theo [SemVer](https://semver.org/lang/vi/). Mọi PR phải thêm mục vào `[Unreleased]`.

## [Unreleased]
### Added
- **Giai đoạn 6 (Crowdsale ICO):** Thêm hợp đồng `packages/hardhat/contracts/ISLCrowdsale.sol` kế thừa OpenZeppelin `Ownable`, `ReentrancyGuard`, dùng `SafeERC20` (`buyTokens`, `receive`, `rate = 1000`, `weiRaised`, `tokensAvailable`, `withdrawFunds`, `recoverUnsoldTokens`), tách biệt hoàn toàn với `ISLToken` (ADR-003).
- Thêm script triển khai `packages/hardhat/deploy/02_deploy_isl_crowdsale.ts` tự động nạp `500.000 ISL` vào kho bán (idempotent) và 10 Unit Test trong `packages/hardhat/test/ISLCrowdsale.ts`.
- **Giai đoạn 5 (Triển khai & tương tác):** Thêm script tương tác CLI `packages/hardhat/scripts/interactISLToken.ts` (`yarn interact:isl`) thay thế `truffle console` (Công đoạn 09): đọc metadata, số dư admin và gửi thử `1 ISL`.
- Thêm workflow triển khai Sepolia thủ công `.github/workflows/deploy-sepolia.yml` với `environment: testnet`, tự chạy `compile` + `test` trước khi deploy, hỗ trợ verify Etherscan và lưu deployment artifacts.
- **Giai đoạn 4 (Kiểm thử & chất lượng):** Bổ sung 6 test edge-case trong `packages/hardhat/test/ISLToken.ts` (self-transfer, self-transferFrom, chuyển 100% số dư, `MaxUint256` infinite approval, `transferFrom` giá trị `0`, ghi đè `allowance`).
- Thêm contract tham chiếu `packages/hardhat/contracts/test/ReferenceOZToken.sol` và bộ test đối chiếu `packages/hardhat/test/ISLToken.oz-parity.ts` so khớp hành vi `ISLToken` với `@openzeppelin/contracts` `ERC20` v5.
- Thêm lệnh `yarn hardhat:coverage` (`hardhat test --network hardhat --coverage`) và tích hợp bước `coverage` + phân tích tĩnh `Slither` (`fail-on: medium`) vào `.github/workflows/ci.yml`.
- **Giai đoạn 3 (Ủy quyền):** Bổ sung `allowance`, `approve`, `transferFrom`, sự kiện `Approval` và custom errors (`InvalidSender`, `InvalidSpender`, `InsufficientAllowance`) vào `packages/hardhat/contracts/ISLToken.sol`, hoàn thiện đủ 9 thành phần chuẩn EIP-20.
- Bổ sung 6 Unit Test cho chuỗi ủy quyền (`approve`, thu hồi `0`, kịch bản slide `100 / 10 / 20 / 10 ISL`, lỗi vượt `allowance`, vượt số dư, địa chỉ `0`) trong `packages/hardhat/test/ISLToken.ts`.
- **Giai đoạn 2 (Token lõi):** Thêm hợp đồng `packages/hardhat/contracts/ISLToken.sol` với metadata (`InSecLab Token`, `ISL`, `18` decimals, `standard`), tổng cung cố định `1.000.000 ISL`, `balanceOf`, `transfer`, sự kiện `Transfer` và custom errors (`InvalidReceiver`, `InsufficientBalance`).
- Thêm bộ Unit Test `packages/hardhat/test/ISLToken.ts` cho metadata, phân bổ tổng cung ban đầu và các kịch bản `transfer` (hợp lệ 250.000 ISL, vượt số dư, địa chỉ 0, chuyển 0 ISL).
- Thêm script triển khai `packages/hardhat/deploy/01_deploy_isl_token.ts` (tag `ISLToken`).
- Khởi tạo nền tảng Scaffold-ETH 2 (Hardhat 3, OpenZeppelin Contracts v5.6, Ethers v6, Next.js 16, RainbowKit v2, Wagmi/Viem) trên nhánh `feature/p1-scaffold`.
- Thêm `.nvmrc` khóa phiên bản Node `22` (khớp `engines.node >=22.13.0`).

### Changed
- Cập nhật `.github/workflows/ci.yml` dùng `node-version-file: .nvmrc` và bổ sung bước `yarn hardhat:check-types`.
- Định dạng mã nguồn toàn monorepo bằng `yarn format`.

## [0.0.0] - 2026-12-23
### Added
- Khung quản lý dự án: PROJECT_PLAN, REQUIREMENTS, ARCHITECTURE, TASKS, CHANGELOG, README.
- GitHub Actions CI chạy trên Pull Request (kiểm tra tài liệu; job contracts/frontend tự bật khi có Scaffold-ETH 2).
- Template Issue (feature, bug, phase) và Pull Request.
- Chưa có mã contract/frontend.
