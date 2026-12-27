import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import { ethers } from "ethers";

const ISL_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function standard() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function transfer(address to, uint256 value) returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
];

function resolveTokenAddress(networkName: string): string {
  if (process.env.ISL_TOKEN_ADDRESS) {
    return process.env.ISL_TOKEN_ADDRESS;
  }

  const deploymentFile = path.resolve(process.cwd(), "deployments", networkName, "ISLToken.json");
  if (!fs.existsSync(deploymentFile)) {
    throw new Error(
      `Không tìm thấy file triển khai tại ${deploymentFile}. Hãy chạy 'yarn deploy' trước hoặc đặt biến môi trường ISL_TOKEN_ADDRESS.`,
    );
  }

  const parsed = JSON.parse(fs.readFileSync(deploymentFile, "utf-8")) as { address?: string };
  if (!parsed.address) {
    throw new Error(`File ${deploymentFile} không chứa trường 'address'.`);
  }
  return parsed.address;
}

/**
 * Kịch bản tương tác CLI (thay thế truffle console ở Công đoạn 09):
 * 1. Kết nối tới ISLToken đã triển khai.
 * 2. Truy vấn metadata (name, symbol, decimals, standard, totalSupply).
 * 3. Kiểm tra số dư ví admin.
 * 4. Thực hiện chuyển 1 ISL sang ví nhận và in txHash + số dư mới.
 */
async function main() {
  const networkName = process.env.NETWORK || "default";
  const rpcUrl = process.env.RPC_URL || "http://127.0.0.1:8545";
  const tokenAddress = resolveTokenAddress(networkName);

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const signer = process.env.SCAFFOLD_ETH_DEPLOYER_PRIVATE_KEY
    ? new ethers.Wallet(process.env.SCAFFOLD_ETH_DEPLOYER_PRIVATE_KEY, provider)
    : await provider.getSigner(0);

  const adminAddress = await signer.getAddress();
  const receiverAddress = process.env.RECEIVER_ADDRESS || (await (await provider.getSigner(1)).getAddress());

  const token = new ethers.Contract(tokenAddress, ISL_ABI, signer);

  const [tokenName, tokenSymbol, tokenDecimals, tokenStandard, totalSupply, adminBalanceBefore] = await Promise.all([
    token.name() as Promise<string>,
    token.symbol() as Promise<string>,
    token.decimals() as Promise<bigint>,
    token.standard() as Promise<string>,
    token.totalSupply() as Promise<bigint>,
    token.balanceOf(adminAddress) as Promise<bigint>,
  ]);

  console.log("=== Thông tin InSecLab Token (Công đoạn 09) ===");
  console.log(`Network   : ${networkName} (${rpcUrl})`);
  console.log(`Contract  : ${tokenAddress}`);
  console.log(`Name      : ${tokenName}`);
  console.log(`Symbol    : ${tokenSymbol}`);
  console.log(`Standard  : ${tokenStandard}`);
  console.log(`Decimals  : ${tokenDecimals.toString()}`);
  console.log(`Supply    : ${ethers.formatUnits(totalSupply, tokenDecimals)} ${tokenSymbol}`);
  console.log(`Admin     : ${adminAddress}`);
  console.log(`Balance 0 : ${ethers.formatUnits(adminBalanceBefore, tokenDecimals)} ${tokenSymbol}`);

  const amount = ethers.parseUnits(process.env.TRANSFER_AMOUNT || "1", tokenDecimals);
  console.log(`\n-> Gửi ${ethers.formatUnits(amount, tokenDecimals)} ${tokenSymbol} tới ${receiverAddress}...`);

  const tx = await token.transfer(receiverAddress, amount);
  const receipt = await tx.wait(1);

  const [adminBalanceAfter, receiverBalanceAfter] = await Promise.all([
    token.balanceOf(adminAddress) as Promise<bigint>,
    token.balanceOf(receiverAddress) as Promise<bigint>,
  ]);

  console.log(`TxHash    : ${receipt?.hash ?? tx.hash}`);
  console.log(`Block     : ${receipt?.blockNumber ?? "pending"}`);
  console.log(`Admin sau : ${ethers.formatUnits(adminBalanceAfter, tokenDecimals)} ${tokenSymbol}`);
  console.log(`Receiver  : ${ethers.formatUnits(receiverBalanceAfter, tokenDecimals)} ${tokenSymbol}`);
}

main().catch(error => {
  console.error("Lỗi khi tương tác ISLToken:", error);
  process.exitCode = 1;
});
