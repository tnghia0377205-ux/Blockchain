# PROJECT_PLAN — InSecLab Token (ISL) dApp

> Nguồn yêu cầu: bài giảng "Xây Dựng Smart Contract ERC-20 dApp" (Truffle/Ganache, 12 công đoạn contract + Part 2 Crowdsale web).
> Nền tảng triển khai: **Scaffold-ETH 2** (Hardhat + Next.js + RainbowKit + Wagmi/Viem). Slide dùng Truffle, Solidity 0.4.2 và Ethers.js CDN; các công cụ này được thay bằng bản hiện đại tương đương (xem ADR-001).

## 1. Mục tiêu
Phát hành token **InSecLab Token (ISL)**, tổng cung **1.000.000 ISL**, đúng chuẩn ERC-20. Sau đó xây Crowdsale bán ISL bằng ETH và giao diện web kết nối ví. Toàn bộ quản lý theo quy trình GitHub chuyên nghiệp.

## 2. Công cụ quản lý
| Công cụ | Vai trò |
| :-- | :-- |
| Git | Phiên bản, tag mỗi giai đoạn, `git revert` để quay lại |
| GitHub Issues | Mỗi công việc/lỗi là 1 issue (template Feature, Bug, Phase) |
| GitHub Projects (v2) | Bảng Kanban: `Backlog → Ready → In Progress → In Review → Done`; field `Phase`, `Priority` |
| GitHub Actions | CI chạy khi mở/cập nhật Pull Request |
| Branch protection (`main`) | Bắt buộc PR + CI xanh mới merge |

## 3. Quy trình Git (bắt buộc)
- `main`: luôn chạy được, chỉ nhận merge từ PR đã qua CI. **Không commit trực tiếp** (ngoại lệ duy nhất: commit khởi tạo tài liệu kế hoạch).
- Mỗi chức năng một nhánh: `feature/p<giai-đoạn>-<tên>` (vd `feature/p2-token-metadata`), sửa lỗi `fix/<issue#>-<tên>`.
- Commit theo Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:`), tham chiếu issue (`Refs #12`).
- PR dùng squash merge, mô tả có `Closes #<issue>`.
- Cuối mỗi giai đoạn: tag `v0.<phase>.0` và cập nhật CHANGELOG + báo cáo tiến độ.
- **Khôi phục:** lỗi sau merge → `git revert <commit-merge>` qua PR `fix/`; quay về mốc ổn định → `git switch -c hotfix/restore-vX origin/main` rồi checkout tag cần thiết. Không dùng `git push --force` lên `main`.

## 4. Quy tắc làm việc
1. **Một giai đoạn tại một thời điểm.** Giai đoạn N+1 chỉ bắt đầu khi mọi tiêu chí hoàn thành (DoD) của N đạt và được xác nhận.
2. **Trước khi sửa code:** chạy `git status`, `git log -5 --oneline`, `git describe --tags` để biết phiên bản hiện tại, và chạy test hiện có.
3. **Không xóa chức năng đang chạy.** Muốn bỏ phải có issue `deprecation`, test thay thế, và được phê duyệt.
4. **Mọi thay đổi ghi vào CHANGELOG.md** (định dạng Keep a Changelog) trong cùng PR.
5. **Báo cáo tiến độ** sau mỗi giai đoạn theo mẫu mục 6.

## 5. Bảy giai đoạn

| # | Giai đoạn | Nội dung chính (đối chiếu slide) | Tiêu chí hoàn thành (DoD) | Tag |
| :-: | :-- | :-- | :-- | :-- |
| 1 | **Nền tảng & môi trường** | Công đoạn 01–02 (khởi tạo, cấu hình mạng local): dựng Scaffold-ETH 2, cấu hình CI, branch protection, template issue/PR | `yarn chain/deploy/start` chạy; contract mẫu deploy local; CI chạy xanh trên 1 PR thử; Projects + labels tạo xong | v0.1.0 |
| 2 | **Token lõi** | Công đoạn 02–04: `name="InSecLab Token"`, `symbol="ISL"`, `decimals`, `totalSupply=1.000.000`, `balanceOf`, `transfer`, event `Transfer` | Test đạt: supply, metadata, balance admin = toàn bộ supply, transfer hợp lệ, transfer vượt số dư bị revert, event phát đúng | v0.2.0 |
| 3 | **Ủy quyền** | Công đoạn 06–07: `approve`, `allowance`, `transferFrom`, event `Approval` | Test đạt: allowance cập nhật, vượt allowance/số dư revert, allowance giảm sau chuyển (20>10 revert, 10 OK, còn 0); khớp ERC-20 đầy đủ 9 thành phần (6 hàm + 2 event + metadata) | v0.3.0 |
| 4 | **Kiểm thử & chất lượng** | Công đoạn 05, 08: bộ unit test hoàn chỉnh, edge-case (địa chỉ 0, tràn số, self-transfer), coverage, lint, gas report, Slither | Coverage ≥ 95% dòng/nhánh contract; không lỗi Slither mức High/Medium chưa xử lý; CI chặn merge khi fail | v0.4.0 |
| 5 | **Triển khai & tương tác** | Công đoạn 09: script deploy, thay "truffle console" bằng Hardhat console/task và tab Debug Contracts; deploy Sepolia | Deploy local + Sepolia thành công, địa chỉ lưu trong `deployedContracts.ts`, contract verify trên Etherscan, kịch bản console (name, symbol, balance 1.000.000, transfer 1 ISL) chạy được | v0.5.0 |
| 6 | **Crowdsale (ICO)** | Part 2: contract bán token (`buyTokens`, `rate`, `weiRaised`, `token`), sự kiện mua, giới hạn, rút ETH | Test đạt: mua đúng tỷ giá, hết token thì revert, chỉ admin rút ETH, không reentrancy; admin đã approve/chuyển token cho Crowdsale | v0.6.0 |
| 7 | **Giao diện web & phát hành** | Part 2: UI Next.js + RainbowKit: kết nối ví, bảng thông số realtime, form mua, trạng thái giao dịch, xử lý lỗi (4001, thiếu ETH, sai mạng); test Sepolia, tài liệu, release | Mua 0.01 ETH trên Sepolia thành công và hiển thị đúng; 3 loại lỗi được xử lý; README đầy đủ; release `v1.0.0` | v1.0.0 |

Phụ thuộc: 1 → 2 → 3 → 4 → 5 → 6 → 7 (tuyến tính, không song song).

## 6. Mẫu báo cáo tiến độ cuối giai đoạn
```
## Báo cáo Giai đoạn N — <tên>  (ngày)
- Kết quả: hoàn thành / chưa hoàn thành
- Issue đã đóng: #..  | PR đã merge: #..
- DoD: [x] mục 1 ... [ ] mục k (lý do)
- Số test: pass/total, coverage: %
- Rủi ro / vấn đề tồn đọng:
- Tag đã tạo: vX.Y.Z
- Đề xuất bắt đầu giai đoạn N+1? (chờ xác nhận)
```

## 7. Rủi ro chính
| Rủi ro | Giảm thiểu |
| :-- | :-- |
| Slide dùng Solidity 0.4.2 và Truffle đã lỗi thời | ADR-001: dùng Solidity ^0.8.x + Hardhat; giữ nguyên hành vi ERC-20 |
| Lộ private key khi deploy Sepolia | Chỉ dùng GitHub Secrets/`environment`, ví testnet riêng, `.env` bị ignore |
| Lỗi logic token sau merge | Test + CI bắt buộc, tag mỗi giai đoạn, `git revert` |
| Crowdsale bị tấn công (reentrancy, tỷ giá) | `ReentrancyGuard`, checks-effects-interactions, test riêng, Slither |
| Chưa có remote GitHub | Phải tạo repo và cấu hình trước khi dùng Projects/branch protection (mục 8) |

## 8. Thiết lập GitHub (thực hiện ở Giai đoạn 1)
1. Tạo repo GitHub, `git remote add origin ...`, `git push -u origin main`.
2. Settings → Branches → rule cho `main`: Require PR, Require status check `CI Status`, Require branches up to date, không cho force-push, không cho xóa.
3. Tạo Project "ISL Roadmap" (Board), thêm field `Phase` (1–7), workflow tự chuyển Done khi issue đóng.
4. Tạo labels: `phase:1`…`phase:7`, `type:feature`, `type:bug`, `type:docs`, `security`, `blocked`.
5. Tạo Milestone cho từng giai đoạn; tạo issue từ TASKS.md.
6. Settings → Secrets/Environments: `testnet` (cần reviewer), secrets `DEPLOYER_PRIVATE_KEY`, `ALCHEMY_API_KEY`, `ETHERSCAN_API_KEY` (chỉ từ Giai đoạn 5).
