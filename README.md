# InSecLab Token (ISL) — ERC-20 dApp

Token **ISL** (tổng cung 1.000.000) và Crowdsale bán token bằng ETH, xây trên **Scaffold-ETH 2**. Quản lý bằng Git, GitHub Issues/Projects/Actions.

> **Trạng thái:** Giai đoạn 0 (lập kế hoạch) xong. Chưa có mã nguồn; các lệnh ở mục 2–4 sẽ hoạt động từ Giai đoạn 1 trở đi.

## 1. Tài liệu
[PROJECT_PLAN](PROJECT_PLAN.md) · [REQUIREMENTS](REQUIREMENTS.md) · [ARCHITECTURE](ARCHITECTURE.md) · [TASKS](TASKS.md) · [CHANGELOG](CHANGELOG.md)

## 2. Cài đặt (từ Giai đoạn 1)
Yêu cầu: Git, Node.js ≥ 20 (hiện máy có v24), Yarn, ví MetaMask.
```bash
git clone <repo-url> && cd ERC20-ISL
yarn install
```

## 3. Chạy local (3 terminal)
```bash
yarn chain     # mạng Hardhat local
yarn deploy    # deploy contract, sinh deployedContracts.ts
yarn start     # web tại http://localhost:3000
```

## 4. Sử dụng
- Tab **Debug Contracts**: gọi `name`, `symbol`, `balanceOf`, `transfer`, `approve`, `transferFrom` của ISL.
- Trang Crowdsale (Giai đoạn 7): kết nối ví, nhập ETH, nhận ISL. Mạng test: Sepolia.
- Kiểm thử: `yarn hardhat:test` (tên script chốt ở Giai đoạn 1).

## 5. Quy trình đóng góp
1. Chọn/tạo Issue, gắn label `phase:N`.
2. `git switch -c feature/pN-<tên>` từ `main` mới nhất.
3. Viết test, code, cập nhật CHANGELOG.
4. Mở PR (`Closes #id`); CI phải xanh mới merge (squash).
5. Lỗi sau merge: `git revert <commit>` qua PR `fix/`. Quay về mốc: `git checkout vX.Y.Z`.

## 6. Giấy phép
Chưa chọn (đề xuất MIT).
