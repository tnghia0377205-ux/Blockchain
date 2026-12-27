import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_ISLToken } from "../generated/abis/ISLToken.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

const DECIMALS = 18n;
const INITIAL_SUPPLY = 1_000_000n * 10n ** DECIMALS;

async function deployISLTokenFixture() {
  const [admin, alice, bob, charlie] = await ethers.getSigners();
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_ISLToken>("ISLToken");
  const islToken = await ethers.getContractAt(abi, address);

  return { env, islToken, admin, alice, bob, charlie };
}

describe("ISLToken — Giai đoạn 2 & 3 (ERC-20 đầy đủ)", function () {
  describe("Deployment & Metadata (FR-02, FR-03, FR-04)", function () {
    it("Khởi tạo đúng metadata (name, symbol, decimals, standard)", async function () {
      const { islToken } = await networkHelpers.loadFixture(deployISLTokenFixture);

      expect(await islToken.name()).to.equal("InSecLab Token");
      expect(await islToken.symbol()).to.equal("ISL");
      expect(await islToken.decimals()).to.equal(DECIMALS);
      expect(await islToken.standard()).to.equal("InSecLab Token v1.0");
    });

    it("Thiết lập tổng cung 1.000.000 ISL và cấp toàn bộ cho ví admin", async function () {
      const { islToken, admin, alice } = await networkHelpers.loadFixture(deployISLTokenFixture);

      expect(await islToken.totalSupply()).to.equal(INITIAL_SUPPLY);
      expect(await islToken.balanceOf(admin.address)).to.equal(INITIAL_SUPPLY);
      expect(await islToken.balanceOf(alice.address)).to.equal(0n);
    });
  });

  describe("Direct Transfer (FR-05)", function () {
    it("Revert với InsufficientBalance khi chuyển vượt quá số dư", async function () {
      const { islToken, admin, alice } = await networkHelpers.loadFixture(deployISLTokenFixture);
      const excessAmount = INITIAL_SUPPLY + 1n;

      await expect(islToken.connect(admin).transfer(alice.address, excessAmount))
        .to.be.revertedWithCustomError(islToken, "InsufficientBalance")
        .withArgs(admin.address, INITIAL_SUPPLY, excessAmount);
    });

    it("Revert với InvalidReceiver khi chuyển tới địa chỉ 0", async function () {
      const { islToken, admin } = await networkHelpers.loadFixture(deployISLTokenFixture);

      await expect(islToken.connect(admin).transfer(ethers.ZeroAddress, 1n))
        .to.be.revertedWithCustomError(islToken, "InvalidReceiver")
        .withArgs(ethers.ZeroAddress);
    });

    it("Chuyển hợp lệ 250.000 ISL, cập nhật đúng số dư và phát sự kiện Transfer", async function () {
      const { islToken, admin, alice } = await networkHelpers.loadFixture(deployISLTokenFixture);
      const transferAmount = 250_000n * 10n ** DECIMALS;

      expect(await islToken.connect(admin).transfer.staticCall(alice.address, transferAmount)).to.equal(true);

      await expect(islToken.connect(admin).transfer(alice.address, transferAmount))
        .to.emit(islToken, "Transfer")
        .withArgs(admin.address, alice.address, transferAmount);

      expect(await islToken.balanceOf(alice.address)).to.equal(transferAmount);
      expect(await islToken.balanceOf(admin.address)).to.equal(INITIAL_SUPPLY - transferAmount);
      expect(await islToken.totalSupply()).to.equal(INITIAL_SUPPLY);
    });

    it("Cho phép chuyển 0 ISL theo chuẩn EIP-20 và phát sự kiện Transfer", async function () {
      const { islToken, admin, bob } = await networkHelpers.loadFixture(deployISLTokenFixture);

      await expect(islToken.connect(admin).transfer(bob.address, 0n))
        .to.emit(islToken, "Transfer")
        .withArgs(admin.address, bob.address, 0n);

      expect(await islToken.balanceOf(bob.address)).to.equal(0n);
      expect(await islToken.balanceOf(admin.address)).to.equal(INITIAL_SUPPLY);
    });
  });

  describe("Approve & Allowance (FR-06, FR-07)", function () {
    it("Cấp quyền chi tiêu, cập nhật allowance và phát sự kiện Approval", async function () {
      const { islToken, admin, bob } = await networkHelpers.loadFixture(deployISLTokenFixture);
      const approveAmount = 100n * 10n ** DECIMALS;

      expect(await islToken.connect(admin).approve.staticCall(bob.address, approveAmount)).to.equal(true);

      await expect(islToken.connect(admin).approve(bob.address, approveAmount))
        .to.emit(islToken, "Approval")
        .withArgs(admin.address, bob.address, approveAmount);

      expect(await islToken.allowance(admin.address, bob.address)).to.equal(approveAmount);
    });

    it("Cho phép thu hồi quyền bằng cách đặt allowance về 0", async function () {
      const { islToken, admin, bob } = await networkHelpers.loadFixture(deployISLTokenFixture);
      const approveAmount = 50n * 10n ** DECIMALS;

      await islToken.connect(admin).approve(bob.address, approveAmount);
      await expect(islToken.connect(admin).approve(bob.address, 0n))
        .to.emit(islToken, "Approval")
        .withArgs(admin.address, bob.address, 0n);

      expect(await islToken.allowance(admin.address, bob.address)).to.equal(0n);
    });

    it("Revert với InvalidSpender khi approve cho địa chỉ 0", async function () {
      const { islToken, admin } = await networkHelpers.loadFixture(deployISLTokenFixture);

      await expect(islToken.connect(admin).approve(ethers.ZeroAddress, 10n))
        .to.be.revertedWithCustomError(islToken, "InvalidSpender")
        .withArgs(ethers.ZeroAddress);
    });
  });

  describe("Delegated Transfer — transferFrom (FR-08, Slide Công đoạn 08)", function () {
    it("Thực thi đúng kịch bản slide: nạp 100 ISL, approve 10 ISL, thử chuyển 20 ISL revert, chuyển 10 ISL thành công và allowance còn 0", async function () {
      const {
        islToken,
        admin,
        alice: fromAccount,
        bob: spendingAccount,
        charlie: toAccount,
      } = await networkHelpers.loadFixture(deployISLTokenFixture);

      const initialTransfer = 100n * 10n ** DECIMALS;
      const allowanceAmount = 10n * 10n ** DECIMALS;
      const excessTransfer = 20n * 10n ** DECIMALS;

      // 1. Admin chuyển 100 ISL cho fromAccount
      await islToken.connect(admin).transfer(fromAccount.address, initialTransfer);
      // 2. fromAccount cấp quyền cho spendingAccount chi tiêu 10 ISL
      await islToken.connect(fromAccount).approve(spendingAccount.address, allowanceAmount);

      // 3. Thử chuyển 20 ISL (> 10 ISL allowance) -> Revert InsufficientAllowance
      await expect(
        islToken.connect(spendingAccount).transferFrom(fromAccount.address, toAccount.address, excessTransfer),
      )
        .to.be.revertedWithCustomError(islToken, "InsufficientAllowance")
        .withArgs(spendingAccount.address, allowanceAmount, excessTransfer);

      // 4. Kiểm tra staticCall trả true và thực hiện chuyển hợp lệ 10 ISL
      expect(
        await islToken
          .connect(spendingAccount)
          .transferFrom.staticCall(fromAccount.address, toAccount.address, allowanceAmount),
      ).to.equal(true);

      await expect(
        islToken.connect(spendingAccount).transferFrom(fromAccount.address, toAccount.address, allowanceAmount),
      )
        .to.emit(islToken, "Transfer")
        .withArgs(fromAccount.address, toAccount.address, allowanceAmount);

      // 5. Xác nhận số dư và hạn mức allowance còn lại = 0
      expect(await islToken.balanceOf(fromAccount.address)).to.equal(initialTransfer - allowanceAmount);
      expect(await islToken.balanceOf(toAccount.address)).to.equal(allowanceAmount);
      expect(await islToken.allowance(fromAccount.address, spendingAccount.address)).to.equal(0n);
    });

    it("Revert với InsufficientBalance khi allowance đủ nhưng số dư ví chủ không đủ", async function () {
      const {
        islToken,
        admin,
        alice: fromAccount,
        bob: spendingAccount,
        charlie: toAccount,
      } = await networkHelpers.loadFixture(deployISLTokenFixture);

      const balance = 100n * 10n ** DECIMALS;
      const highAllowance = 200n * 10n ** DECIMALS;

      await islToken.connect(admin).transfer(fromAccount.address, balance);
      await islToken.connect(fromAccount).approve(spendingAccount.address, highAllowance);

      await expect(
        islToken.connect(spendingAccount).transferFrom(fromAccount.address, toAccount.address, highAllowance),
      )
        .to.be.revertedWithCustomError(islToken, "InsufficientBalance")
        .withArgs(fromAccount.address, balance, highAllowance);
    });

    it("Revert với InvalidSender hoặc InvalidReceiver khi truyền địa chỉ 0", async function () {
      const { islToken, admin, alice, bob } = await networkHelpers.loadFixture(deployISLTokenFixture);

      await expect(islToken.connect(bob).transferFrom(ethers.ZeroAddress, alice.address, 1n))
        .to.be.revertedWithCustomError(islToken, "InvalidSender")
        .withArgs(ethers.ZeroAddress);

      await islToken.connect(admin).approve(bob.address, 10n);
      await expect(islToken.connect(bob).transferFrom(admin.address, ethers.ZeroAddress, 1n))
        .to.be.revertedWithCustomError(islToken, "InvalidReceiver")
        .withArgs(ethers.ZeroAddress);
    });
  });
});
