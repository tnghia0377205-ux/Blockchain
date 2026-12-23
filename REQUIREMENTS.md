# REQUIREMENTS — ISL Token dApp

Mã: FR = chức năng, NFR = phi chức năng. Cột "GĐ" là giai đoạn triển khai.

## 1. Tham số token
| Tham số | Giá trị |
| :-- | :-- |
| Tên | InSecLab Token |
| Ký hiệu | ISL |
| Tổng cung | 1.000.000 ISL, cấp toàn bộ cho ví deploy (admin) khi khởi tạo |
| Decimals | **Cần chốt** (xem OQ-1). Slide dùng số nguyên không decimals (1.000.000 đơn vị); đề xuất 18 chuẩn thực tế |

## 2. Yêu cầu chức năng
| ID | Yêu cầu | GĐ |
| :-- | :-- | :-: |
| FR-01 | Dự án chạy local qua Scaffold-ETH 2 (chain, deploy, web) | 1 |
| FR-02 | Có `name()`, `symbol()`, `decimals()` | 2 |
| FR-03 | `totalSupply()` trả 1.000.000 ISL, cố định, không mint thêm | 2 |
| FR-04 | `balanceOf(address)`; admin nắm toàn bộ cung sau deploy | 2 |
| FR-05 | `transfer(to, value)`: trừ gửi, cộng nhận, phát `Transfer`, trả `true`; revert nếu vượt số dư | 2 |
| FR-06 | `approve(spender, value)` cập nhật `allowance`, phát `Approval`, trả `true` | 3 |
| FR-07 | `allowance(owner, spender)` | 3 |
| FR-08 | `transferFrom(from, to, value)`: revert nếu `value > balance[from]` hoặc `value > allowance[from][msg.sender]`; trừ số dư, trừ allowance, phát `Transfer` | 3 |
| FR-09 | Bộ test tự động cho toàn bộ kịch bản ở slide (transfer, delegated transfer) và edge-case | 4 |
| FR-10 | Deploy local và Sepolia bằng script có thể lặp lại; tương tác qua console/Debug UI (đọc name, symbol, balance, chuyển 1 ISL) | 5 |
| FR-11 | Crowdsale: `buyTokens()` payable, `rate()`, `weiRaised()`, `token()`; chuyển ISL tương ứng ETH nhận | 6 |
| FR-12 | Crowdsale: giới hạn theo số token còn lại; admin rút ETH; phát event mua | 6 |
| FR-13 | Web: nút kết nối ví, hiển thị địa chỉ rút gọn, cập nhật khi đổi tài khoản/mạng | 7 |
| FR-14 | Web: hiển thị tỷ giá, số token còn bán, tổng ETH đã huy động (realtime) | 7 |
| FR-15 | Web: form nhập ETH, tính token nhận, gửi giao dịch, hiển thị trạng thái + link Etherscan | 7 |
| FR-16 | Web: xử lý lỗi user từ chối (4001), thiếu ETH, sai mạng (yêu cầu chuyển Sepolia) | 7 |

## 3. Yêu cầu phi chức năng
| ID | Yêu cầu |
| :-- | :-- |
| NFR-01 Bảo mật | Dùng Solidity ^0.8 (kiểm tra tràn số mặc định), `require`/custom error, không gọi ngoài trước khi cập nhật state; Crowdsale dùng chống reentrancy; Slither không còn lỗi High/Medium |
| NFR-02 Chất lượng | Coverage ≥ 95% cho contract; lint (Solhint, ESLint, Prettier) sạch |
| NFR-03 Tương thích | Tuân thủ EIP-20 (hàm, event, hành vi `transfer` 0 giá trị hợp lệ) |
| NFR-04 Tái lập | Cài đặt từ repo sạch chỉ bằng lệnh trong README; Node/Yarn khóa phiên bản (`.nvmrc`, `packageManager`) |
| NFR-05 CI/CD | Mọi PR chạy compile + test + lint + type-check; merge bị chặn nếu fail |
| NFR-06 Truy vết | Mỗi thay đổi gắn issue + CHANGELOG; mỗi giai đoạn có tag |
| NFR-07 Khôi phục | Có thể quay về tag trước bằng revert/checkout mà không mất lịch sử |
| NFR-08 Bí mật | Không commit khóa; `.env` bị ignore; deploy testnet dùng GitHub Secrets/Environment |
| NFR-09 UX | Giao diện phản hồi trạng thái giao dịch trong ≤ 1 giây sau khi người dùng thao tác; thông báo lỗi bằng tiếng Việt dễ hiểu |
| NFR-10 Hiệu năng gas | Báo cáo gas có trong CI; không có vòng lặp không giới hạn |

## 4. Ngoài phạm vi
Mainnet deploy, mint/burn thêm, whitelist/KYC, vesting, token upgradeable proxy (có thể xem xét sau v1.0.0).

## 5. Câu hỏi mở (cần bạn quyết định trước Giai đoạn 2)
- **OQ-1 Decimals:** 18 (chuẩn, 1.000.000 ISL = 1e24 đơn vị) hay 0 (giống slide)? Đề xuất: 18.
- **OQ-2 Cách viết contract:** (a) tự viết từ đầu giống slide để học, kèm test so khớp với bản OpenZeppelin (đề xuất), hay (b) kế thừa OpenZeppelin `ERC20`.
- **OQ-3 Tỷ giá Crowdsale** (slide minh họa 1 ETH = 1.000 token, 500.000 token để bán): xác nhận số liệu.
- **OQ-4 Foundry hay Hardhat** làm backend Scaffold-ETH 2 (đề xuất Hardhat, khớp slide có test JS).
