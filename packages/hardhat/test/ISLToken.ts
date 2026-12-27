import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_ISLToken } from "../generated/abis/ISLToken.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

const DECIMALS = 18n;
const INITIAL_SUPPLY = 1_000_000n * 10n ** DECIMALS;

async function deployISLTokenFixture() {
  const [admin, alice, bob] = await ethers.getSigners();
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_ISLToken>("ISLToken");
  const islToken = await ethers.getContractAt(abi, address);

  return { env, islToken, admin, alice, bob };
}

describe("ISLToken — Giai đoạn 2 (Token lõi)", function () {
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
});
