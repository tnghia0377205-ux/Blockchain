import { expect } from "chai";
import { network } from "hardhat";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

const DECIMALS = 18n;
const RATE = 1_000n;
const INITIAL_SUPPLY = 1_000_000n * 10n ** DECIMALS;
const TOKENS_FOR_SALE = 500_000n * 10n ** DECIMALS;

async function deployCrowdsaleFixture() {
  const [admin, buyer, other] = await ethers.getSigners();
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });

  const tokenDep = env.get("ISLToken");
  const saleDep = env.get("ISLCrowdsale");

  const islToken = await ethers.getContractAt("ISLToken", tokenDep.address);
  const crowdsale = await ethers.getContractAt("ISLCrowdsale", saleDep.address);

  return { islToken, crowdsale, admin, buyer, other };
}

describe("ISLCrowdsale — Giai đoạn 6 (ICO Crowdsale)", function () {
  describe("Deployment & Configuration", function () {
    it("Khởi tạo đúng địa chỉ token, tỷ giá 1.000 ISL/ETH, owner và kho bán 500.000 ISL", async function () {
      const { islToken, crowdsale, admin } = await networkHelpers.loadFixture(deployCrowdsaleFixture);

      expect(await crowdsale.token()).to.equal(ethers.getAddress(await islToken.getAddress()));
      expect(await crowdsale.rate()).to.equal(RATE);
      expect(await crowdsale.weiRaised()).to.equal(0n);
      expect(await crowdsale.owner()).to.equal(admin.address);
      expect(await crowdsale.tokensAvailable()).to.equal(TOKENS_FOR_SALE);
      expect(await islToken.balanceOf(admin.address)).to.equal(INITIAL_SUPPLY - TOKENS_FOR_SALE);
    });

    it("Revert khi khởi tạo với địa chỉ token 0 hoặc tỷ giá bằng 0", async function () {
      const { islToken, admin } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const Factory = await ethers.getContractFactory("ISLCrowdsale");

      await expect(Factory.deploy(ethers.ZeroAddress, RATE, admin.address)).to.be.revertedWithCustomError(
        Factory,
        "InvalidTokenAddress",
      );

      await expect(Factory.deploy(await islToken.getAddress(), 0n, admin.address)).to.be.revertedWithCustomError(
        Factory,
        "InvalidRate",
      );
    });
  });

  describe("Buying Tokens (FR-11, FR-12)", function () {
    it("Revert với ZeroEthSent khi gọi buyTokens không kèm ETH", async function () {
      const { crowdsale, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);

      await expect(crowdsale.connect(buyer).buyTokens({ value: 0n })).to.be.revertedWithCustomError(
        crowdsale,
        "ZeroEthSent",
      );
    });

    it("Mua bằng 1 ETH nhận đúng 1.000 ISL, cập nhật weiRaised và phát sự kiện", async function () {
      const { islToken, crowdsale, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const ethPaid = ethers.parseEther("1");
      const expectedTokens = ethPaid * RATE;

      await expect(crowdsale.connect(buyer).buyTokens({ value: ethPaid }))
        .to.emit(crowdsale, "TokensPurchased")
        .withArgs(buyer.address, ethPaid, expectedTokens);

      expect(await islToken.balanceOf(buyer.address)).to.equal(expectedTokens);
      expect(await crowdsale.weiRaised()).to.equal(ethPaid);
      expect(await crowdsale.tokensAvailable()).to.equal(TOKENS_FOR_SALE - expectedTokens);
    });

    it("Mua 0.01 ETH (kịch bản test Sepolia ở slide) nhận đúng 10 ISL", async function () {
      const { islToken, crowdsale, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const ethPaid = ethers.parseEther("0.01");
      const expectedTokens = 10n * 10n ** DECIMALS;

      await crowdsale.connect(buyer).buyTokens({ value: ethPaid });

      expect(await islToken.balanceOf(buyer.address)).to.equal(expectedTokens);
      expect(await crowdsale.weiRaised()).to.equal(ethPaid);
    });

    it("Gửi ETH trực tiếp vào địa chỉ hợp đồng (receive) cũng tự động mua token", async function () {
      const { islToken, crowdsale, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const ethPaid = ethers.parseEther("0.5");
      const expectedTokens = 500n * 10n ** DECIMALS;

      await buyer.sendTransaction({
        to: await crowdsale.getAddress(),
        value: ethPaid,
      });

      expect(await islToken.balanceOf(buyer.address)).to.equal(expectedTokens);
      expect(await crowdsale.weiRaised()).to.equal(ethPaid);
    });

    it("Revert với InsufficientTokensAvailable khi lượng mua vượt quá kho token còn lại", async function () {
      const { crowdsale, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const tooMuchEth = ethers.parseEther("501"); // 501.000 ISL > 500.000 ISL

      await expect(crowdsale.connect(buyer).buyTokens({ value: tooMuchEth }))
        .to.be.revertedWithCustomError(crowdsale, "InsufficientTokensAvailable")
        .withArgs(tooMuchEth * RATE, TOKENS_FOR_SALE);
    });
  });

  describe("Admin Controls — Withdraw ETH & Recover Tokens (FR-12)", function () {
    it("Chỉ owner mới được rút ETH và thu hồi token dư", async function () {
      const { crowdsale, buyer, other } = await networkHelpers.loadFixture(deployCrowdsaleFixture);

      await crowdsale.connect(buyer).buyTokens({ value: ethers.parseEther("1") });

      await expect(crowdsale.connect(other).withdrawFunds())
        .to.be.revertedWithCustomError(crowdsale, "OwnableUnauthorizedAccount")
        .withArgs(other.address);

      await expect(crowdsale.connect(other).recoverUnsoldTokens(1n))
        .to.be.revertedWithCustomError(crowdsale, "OwnableUnauthorizedAccount")
        .withArgs(other.address);
    });

    it("Revert với ZeroBalanceToWithdraw khi rút ETH lúc số dư bằng 0", async function () {
      const { crowdsale, admin } = await networkHelpers.loadFixture(deployCrowdsaleFixture);

      await expect(crowdsale.connect(admin).withdrawFunds()).to.be.revertedWithCustomError(
        crowdsale,
        "ZeroBalanceToWithdraw",
      );
    });

    it("Owner rút toàn bộ ETH đã huy động và thu hồi token dư thành công", async function () {
      const { islToken, crowdsale, admin, buyer } = await networkHelpers.loadFixture(deployCrowdsaleFixture);
      const ethPaid = ethers.parseEther("2");

      await crowdsale.connect(buyer).buyTokens({ value: ethPaid });

      await expect(crowdsale.connect(admin).withdrawFunds())
        .to.emit(crowdsale, "FundsWithdrawn")
        .withArgs(admin.address, ethPaid);

      expect(await ethers.provider.getBalance(await crowdsale.getAddress())).to.equal(0n);

      const remaining = await crowdsale.tokensAvailable();
      await expect(crowdsale.connect(admin).recoverUnsoldTokens(remaining + 1n))
        .to.be.revertedWithCustomError(crowdsale, "InsufficientTokensAvailable")
        .withArgs(remaining + 1n, remaining);

      await expect(crowdsale.connect(admin).recoverUnsoldTokens(remaining))
        .to.emit(crowdsale, "UnsoldTokensRecovered")
        .withArgs(admin.address, remaining);

      expect(await crowdsale.tokensAvailable()).to.equal(0n);
      expect(await islToken.balanceOf(admin.address)).to.equal(INITIAL_SUPPLY - ethPaid * RATE);
    });
  });
});
