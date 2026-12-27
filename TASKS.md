# TASKS

Trạng thái: ⬜ Chưa làm · 🟦 Đang làm · ✅ Xong · ⛔ Bị chặn
Giai đoạn hiện tại: **7 — Giao diện web & phát hành** (đã hoàn thành mã nguồn & build frontend trên nhánh `feature/p7-web-crowdsale`; chờ gắn GitHub remote để chạy CI, deploy Sepolia và release `v1.0.0`)

## Giai đoạn 0 — Lập kế hoạch
| ID | Công việc | Trạng thái |
| :-- | :-- | :-: |
| T-0.1 | Phân tích slide, tách giai đoạn | ✅ |
| T-0.2 | Tạo PROJECT_PLAN, REQUIREMENTS, ARCHITECTURE, TASKS, CHANGELOG, README | ✅ |
| T-0.3 | Tạo CI workflow, template issue/PR | ✅ |
| T-0.4 | `git init`, commit khởi tạo, tag `v0.0.0` | ✅ |
| T-0.5 | Chốt câu hỏi mở OQ-1…OQ-4 (dùng mặc định đề xuất: 18 decimals, tự viết + đối chiếu OZ, Hardhat) | ✅ |

## Giai đoạn 1 — Nền tảng & môi trường (nhánh `feature/p1-*`)
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-1.1 | Tạo repo GitHub, push `main`, bật branch protection | (thủ công) | ⬜ |
| T-1.2 | Tạo labels, milestones, Project board, issue từ file này | (thủ công) | ⬜ |
| T-1.3 | Cài yarn, khởi tạo Scaffold-ETH 2 (`create-eth`, Hardhat) & `yarn install` | `feature/p1-scaffold` | ✅ |
| T-1.4 | Khóa phiên bản Node (`.nvmrc`), chạy `format`/`lint`/`next:check-types`/`next:build` (✅); `hardhat:compile`/`test`/`chain`/`deploy` (⛔ bị Windows Application Control chặn `edr.win32-x64-msvc.node`) | `feature/p1-scaffold` | ⛔ |
| T-1.5 | Điều chỉnh CI theo script thật (`.nvmrc` Node 22 + `hardhat:check-types`); chờ đẩy lên GitHub mở PR thử CI xanh | `feature/p1-scaffold` | 🟦 |

## Giai đoạn 2 — Token lõi
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-2.1 | Test metadata + totalSupply (`packages/hardhat/test/ISLToken.ts`) | `feature/p2-token-core` | ✅ |
| T-2.2 | Contract `ISLToken.sol`: metadata, supply cố định 1.000.000 ISL (18 decimals), `balanceOf` | `feature/p2-token-core` | ✅ |
| T-2.3 | `transfer` + event `Transfer` + custom errors (`InsufficientBalance`, `InvalidReceiver`) + unit tests | `feature/p2-token-core` | ✅ |
| T-2.4 | Script deploy local (`packages/hardhat/deploy/01_deploy_isl_token.ts`) | `feature/p2-token-core` | ✅ |

## Giai đoạn 3 — Ủy quyền
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-3.1 | `approve` / `allowance` / event `Approval` + custom error `InvalidSpender` | `feature/p3-delegated-transfer` | ✅ |
| T-3.2 | `transferFrom` + khấu trừ `allowance` + kiểm tra `InsufficientAllowance` / `InsufficientBalance` / địa chỉ 0 | `feature/p3-delegated-transfer` | ✅ |
| T-3.3 | Unit test kịch bản slide `100 / 10 / 20 / 10 ISL` và các case lỗi ủy quyền | `feature/p3-delegated-transfer` | ✅ |

## Giai đoạn 4 — Kiểm thử & chất lượng
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-4.1 | Edge-case tests (self-transfer, self-transferFrom, chuyển 100%, MaxUint256, 0-value transferFrom, ghi đè allowance) | `feature/p4-quality-testing` | ✅ |
| T-4.2 | Bổ sung script `yarn hardhat:coverage` (Hardhat 3 `--coverage`) + gas report (`--gas-stats`) trong CI | `feature/p4-quality-testing` | ✅ |
| T-4.3 | Tích hợp Slither (`crytic/slither-action`, `fail-on: medium`) + lint trong `.github/workflows/ci.yml` | `feature/p4-quality-testing` | ✅ |
| T-4.4 | Contract tham chiếu `ReferenceOZToken.sol` & bộ test đối chiếu `ISLToken.oz-parity.ts` với OpenZeppelin ERC20 v5 | `feature/p4-quality-testing` | ✅ |

## Giai đoạn 5 — Triển khai & tương tác
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-5.1 | Script tương tác CLI `interactISLToken.ts` (`yarn interact:isl`: đọc metadata, số dư, chuyển 1 ISL) | `feature/p5-deploy-interact` | ✅ |
| T-5.2 | Workflow deploy Sepolia thủ công `.github/workflows/deploy-sepolia.yml` có `environment: testnet` & verify | `feature/p5-deploy-interact` | ✅ |
| T-5.3 | Cập nhật `README.md` (hướng dẫn chạy, tương tác CLI, bảng địa chỉ); chờ chạy thật trên Sepolia | `feature/p5-deploy-interact` | 🟦 |

## Giai đoạn 6 — Crowdsale
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-6.1 | Hợp đồng `ISLCrowdsale.sol` (`buyTokens`, `rate=1000`, `weiRaised`, `tokensAvailable`, `receive`) + Unit Test | `feature/p6-crowdsale` | ✅ |
| T-6.2 | Giới hạn kho bán, rút ETH (`withdrawFunds`), thu hồi token dư (`recoverUnsoldTokens`), `Ownable` + `ReentrancyGuard` + `SafeERC20` | `feature/p6-crowdsale` | ✅ |
| T-6.3 | Script deploy `02_deploy_isl_crowdsale.ts` nạp 500.000 ISL vào Crowdsale + cô lập fixture `test/ISLToken.ts` | `feature/p6-crowdsale` | ✅ |

## Giai đoạn 7 — Giao diện web & phát hành
| ID | Công việc | Nhánh | Trạng thái |
| :-- | :-- | :-- | :-: |
| T-7.1 | Kết nối ví (RainbowKit), địa chỉ rút gọn, số dư ETH/ISL, tự cập nhật đổi tài khoản/mạng (`hardhat` + `sepolia`) | `feature/p7-web-crowdsale` | ✅ |
| T-7.2 | Bảng thông số realtime (`rate`, `tokensAvailable`, `weiRaised`, tiến độ mở bán) | `feature/p7-web-crowdsale` | ✅ |
| T-7.3 | Form mua ISL (`/crowdsale`) + trạng thái giao dịch + link Block Explorer / Etherscan | `feature/p7-web-crowdsale` | ✅ |
| T-7.4 | Bộ xử lý lỗi tiếng Việt (`islErrorParser.ts`: mã `4001`, thiếu ETH, sai mạng + nút chuyển mạng) | `feature/p7-web-crowdsale` | ✅ |
| T-7.5 | Kiểm chứng `next:check-types`, `next:lint`, `next:build` (✅); chờ test 0.01 ETH trên Sepolia & release `v1.0.0` sau khi push GitHub | `feature/p7-web-crowdsale` | 🟦 |
