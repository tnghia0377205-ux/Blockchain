import { expect } from "chai";
import { network } from "hardhat";

const { networkHelpers, ethers } = await network.create();

const DECIMALS = 18n;
const INITIAL_SUPPLY = 1_000_000n * 10n ** DECIMALS;

async function deployParityFixture() {
  const [admin, alice, bob, charlie] = await ethers.getSigners();

  const ISLFactory = await ethers.getContractFactory("ISLToken");
  const OZFactory = await ethers.getContractFactory("ReferenceOZToken");

  const isl = await ISLFactory.deploy(INITIAL_SUPPLY);
  const oz = await OZFactory.deploy(INITIAL_SUPPLY);

  return { isl, oz, admin, alice, bob, charlie };
}

describe("ISLToken vs OpenZeppelin ERC20 v5 — Parity Tests (GĐ4 — T-4.4)", function () {
  it("Khớp hoàn toàn metadata và tổng cung ban đầu", async function () {
    const { isl, oz, admin } = await networkHelpers.loadFixture(deployParityFixture);

    expect(await isl.name()).to.equal(await oz.name());
    expect(await isl.symbol()).to.equal(await oz.symbol());
    expect(await isl.decimals()).to.equal(await oz.decimals());
    expect(await isl.totalSupply()).to.equal(await oz.totalSupply());
    expect(await isl.balanceOf(admin.address)).to.equal(await oz.balanceOf(admin.address));
  });

  it("Khớp hoàn toàn trạng thái sau chuỗi giao dịch transfer, approve, transferFrom và MaxUint256", async function () {
    const { isl, oz, admin, alice, bob, charlie } = await networkHelpers.loadFixture(deployParityFixture);

    const a1 = 250_000n * 10n ** DECIMALS;
    const a2 = 50_000n * 10n ** DECIMALS;
    const a3 = 12_345n * 10n ** DECIMALS;

    // 1. Direct transfer
    await isl.connect(admin).transfer(alice.address, a1);
    await oz.connect(admin).transfer(alice.address, a1);

    // 2. Approve & partial transferFrom
    await isl.connect(alice).approve(bob.address, a2);
    await oz.connect(alice).approve(bob.address, a2);
    await isl.connect(bob).transferFrom(alice.address, charlie.address, a3);
    await oz.connect(bob).transferFrom(alice.address, charlie.address, a3);

    // 3. Infinite approval
    await isl.connect(alice).approve(charlie.address, ethers.MaxUint256);
    await oz.connect(alice).approve(charlie.address, ethers.MaxUint256);
    await isl.connect(charlie).transferFrom(alice.address, bob.address, a3);
    await oz.connect(charlie).transferFrom(alice.address, bob.address, a3);

    // 4. Zero transfer
    await isl.connect(bob).transfer(admin.address, 0n);
    await oz.connect(bob).transfer(admin.address, 0n);

    for (const account of [admin, alice, bob, charlie]) {
      expect(await isl.balanceOf(account.address)).to.equal(await oz.balanceOf(account.address));
    }

    expect(await isl.allowance(alice.address, bob.address)).to.equal(await oz.allowance(alice.address, bob.address));
    expect(await isl.allowance(alice.address, charlie.address)).to.equal(
      await oz.allowance(alice.address, charlie.address),
    );
    expect(await isl.totalSupply()).to.equal(await oz.totalSupply());
  });

  it("Đều revert cùng các điều kiện lỗi (vượt số dư, vượt allowance, địa chỉ 0)", async function () {
    const { isl, oz, admin, alice, bob } = await networkHelpers.loadFixture(deployParityFixture);

    await expect(isl.connect(alice).transfer(bob.address, 1n)).to.revert(ethers);
    await expect(oz.connect(alice).transfer(bob.address, 1n)).to.revert(ethers);

    await expect(isl.connect(admin).transfer(ethers.ZeroAddress, 1n)).to.revert(ethers);
    await expect(oz.connect(admin).transfer(ethers.ZeroAddress, 1n)).to.revert(ethers);

    await expect(isl.connect(admin).approve(ethers.ZeroAddress, 1n)).to.revert(ethers);
    await expect(oz.connect(admin).approve(ethers.ZeroAddress, 1n)).to.revert(ethers);

    await expect(isl.connect(bob).transferFrom(admin.address, alice.address, 1n)).to.revert(ethers);
    await expect(oz.connect(bob).transferFrom(admin.address, alice.address, 1n)).to.revert(ethers);
  });
});
