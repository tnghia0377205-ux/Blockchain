# InSecLab Token (ISL) — ERC-20 dApp

Token **ISL** (tổng cung 1.000.000) và Crowdsale bán token bằng ETH, xây trên **Scaffold-ETH 2**. Quản lý bằng Git, GitHub Issues/Projects/Actions.

> **Trạng thái:** Đã hoàn thành mã nguồn toàn bộ 7 giai đoạn trên các nhánh feature riêng biệt (`feature/p1-scaffold` → `feature/p7-web-crowdsale`). Nhánh `main` giữ nguyên tại `v0.0.0` chờ đẩy lên GitHub để chạy kiểm thử CI (`ubuntu-latest`) và hợp nhất theo quy trình PR.

## 1. Tài liệu
[PROJECT_PLAN](PROJECT_PLAN.md) · [REQUIREMENTS](REQUIREMENTS.md) · [ARCHITECTURE](ARCHITECTURE.md) · [TASKS](TASKS.md) · [CHANGELOG](CHANGELOG.md)

## 2. Cài đặt
Yêu cầu: Git, Node.js `>=22.13.0` (xem `.nvmrc`), Yarn 4 (kèm sẵn qua `.yarnrc.yml`), ví MetaMask.
```bash
git clone <repo-url> && cd ERC20-ISL
yarn install
```

## 3. Chạy local (3 terminal)
```bash
yarn chain                           # 1. Mạng Hardhat local (127.0.0.1:8545)
yarn deploy --tags ISLToken          # 2. Deploy ISLToken, tự sinh deployedContracts.ts
yarn start                           # 3. Giao diện web tại http://localhost:3000
```

## 4. Tương tác & Kiểm thử
- **Tương tác CLI (Công đoạn 09):** sau khi chạy `yarn chain` và `yarn deploy --tags ISLToken`, chạy:
  ```bash
  yarn interact:isl
  ```
  Script sẽ đọc `name`, `symbol`, `totalSupply`, `balanceOf(admin)` và thực hiện chuyển thử `1 ISL` kèm in `txHash`.
- **Trang Crowdsale ICO (`/crowdsale`):** kết nối ví qua RainbowKit, theo dõi realtime tỷ giá (`1 ETH = 1.000 ISL`), số dư khả dụng và ETH huy động, nhập số ETH mua token, xem link Explorer và xử lý lỗi (`4001`, thiếu ETH, sai mạng).
- **Tab Debug Contracts (`/debug`):** gọi trực tiếp `name`, `symbol`, `balanceOf`, `transfer`, `approve`, `transferFrom`.
- **Kiểm thử & Coverage:**
  ```bash
  yarn hardhat:test       # Unit tests + gas stats
  yarn hardhat:coverage   # Báo cáo coverage
  yarn lint               # ESLint + Prettier toàn monorepo
  ```
- **Triển khai Sepolia Testnet:** kích hoạt workflow thủ công `.github/workflows/deploy-sepolia.yml` (yêu cầu cấu hình Environment `testnet` và các Secrets `SCAFFOLD_ETH_DEPLOYER_PRIVATE_KEY`, `ALCHEMY_API_KEY`, `ETHERSCAN_API_KEY`).

### Địa chỉ hợp đồng đã triển khai
| Mạng | Contract | Địa chỉ | Etherscan |
| :-- | :-- | :-- | :-- |
| Hardhat Local | `ISLToken` | Tự sinh trong `packages/nextjs/contracts/deployedContracts.ts` | — |
| Sepolia | `ISLToken` | *(Chờ chạy workflow `deploy-sepolia.yml`)* | — |

## 5. Quy trình đóng góp
1. Chọn/tạo Issue, gắn label `phase:N`.
2. `git switch -c feature/pN-<tên>` từ `main` mới nhất.
3. Viết test, code, cập nhật CHANGELOG.
4. Mở PR (`Closes #id`); CI phải xanh mới merge (squash).
5. Lỗi sau merge: `git revert <commit>` qua PR `fix/`. Quay về mốc: `git checkout vX.Y.Z`.

## 6. Giấy phép
Chưa chọn (đề xuất MIT).
