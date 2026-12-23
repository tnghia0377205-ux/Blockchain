# ARCHITECTURE — ISL Token dApp

## 1. Tổng quan
```mermaid
flowchart LR
    U["Người dùng + MetaMask"] --> FE["packages/nextjs: Next.js, RainbowKit, Wagmi, Viem"]
    FE -->|"JSON-RPC, ký giao dịch"| N["Mạng EVM: Hardhat local / Sepolia"]
    subgraph SC["packages/hardhat"]
        T["ISLToken (ERC-20)"]
        C["ISLCrowdsale"]
        C -->|"transfer ISL"| T
    end
    N --- SC
    SC -->|"yarn deploy: sinh ABI + địa chỉ"| D["nextjs/contracts/deployedContracts.ts"]
    D --> FE
```

## 2. Cấu trúc thư mục đích (sau Giai đoạn 1)
```
ERC20-ISL/
├─ .github/
│  ├─ workflows/ci.yml
│  ├─ ISSUE_TEMPLATE/ (feature.yml, bug.yml, phase.yml, config.yml)
│  └─ pull_request_template.md
├─ packages/
│  ├─ hardhat/   contracts/ deploy/ test/ hardhat.config.ts
│  └─ nextjs/    app/ components/ contracts/ scaffold.config.ts
├─ PROJECT_PLAN.md  REQUIREMENTS.md  ARCHITECTURE.md  TASKS.md  CHANGELOG.md  README.md
```

## 3. Thành phần
| Thành phần | Trách nhiệm | GĐ |
| :-- | :-- | :-: |
| `ISLToken` | ERC-20: metadata, supply cố định, `balanceOf`, `transfer`, `approve`, `allowance`, `transferFrom`, events. Constructor nhận `initialSupply`, cấp cho `msg.sender` | 2–3 |
| `ISLCrowdsale` | Nhận ETH, tính `tokens = msg.value * rate`, chuyển ISL từ kho; `weiRaised`; rút ETH (owner) | 6 |
| Deploy scripts (`hardhat-deploy`) | Deploy Token → Crowdsale → nạp token vào Crowdsale | 5–6 |
| Test (Hardhat + Chai + ethers v6) | Unit test, coverage, gas | 2–6 |
| Frontend | Kết nối ví, đọc dữ liệu realtime, form mua, xử lý lỗi | 7 |

## 4. Mô hình dữ liệu on-chain (ISLToken)
`name`, `symbol`, `decimals`, `totalSupply` (uint256) · `balanceOf: mapping(address=>uint256)` · `allowance: mapping(address=>mapping(address=>uint256))` · Events `Transfer(from,to,value)`, `Approval(owner,spender,value)`.

## 5. Luồng chính
```mermaid
sequenceDiagram
    participant B as Người mua
    participant W as MetaMask
    participant CS as ISLCrowdsale
    participant T as ISLToken
    B->>W: Nhập ETH, bấm Mua
    W->>CS: buyTokens() kèm value
    CS->>CS: kiểm tra còn token, cập nhật weiRaised
    CS->>T: transfer(buyer, tokens)
    T-->>B: event Transfer
    CS-->>B: event TokensPurchased
```
Ủy quyền: chủ ví `approve(spender, v)` → spender `transferFrom(owner, to, ≤ v)`.

## 6. Quyết định kiến trúc (ADR)
| ADR | Quyết định | Lý do |
| :-- | :-- | :-- |
| 001 | Thay Truffle/Ganache/Solidity 0.4.2/Ethers CDN bằng Scaffold-ETH 2 (Hardhat) / Solidity ^0.8 / Wagmi+Viem | Truffle đã ngừng phát triển; 0.8 an toàn tràn số; yêu cầu dùng Scaffold-ETH 2. Hành vi ERC-20 giữ nguyên |
| 002 | Supply cố định, không mint | Khớp mục tiêu ICO trong slide |
| 003 | Crowdsale tách contract riêng, token không biết Crowdsale | Giữ ERC-20 thuần, dễ kiểm thử, không phá chức năng khi thêm GĐ 6 |
| 004 | `main` chỉ nhận PR qua CI | Yêu cầu quy trình |
| 005 | (Chờ OQ-2) Tự viết ERC-20 + test đối chiếu OpenZeppelin | Vừa học vừa có chuẩn tham chiếu |

## 7. Bảo mật
Checks-effects-interactions, `ReentrancyGuard` cho Crowdsale, không `tx.origin`, kiểm tra địa chỉ 0, Slither trong CI, khóa trong GitHub Secrets.

## 8. CI/CD
PR → `docs` (kiểm tra file bắt buộc + CHANGELOG) → `contracts` (compile, lint, test, coverage) → `frontend` (type-check, lint, build) → `CI Status` (gộp, là check bắt buộc của `main`). Deploy testnet chỉ chạy thủ công (`workflow_dispatch`) với environment có người duyệt (từ GĐ 5).
