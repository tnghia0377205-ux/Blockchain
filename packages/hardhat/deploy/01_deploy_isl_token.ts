import { artifacts, deployScript } from "../rocketh/deploy.js";

const INITIAL_SUPPLY = 1_000_000n * 10n ** 18n;

/**
 * Triển khai hợp đồng ISLToken (InSecLab Token) với tổng cung cố định 1.000.000 ISL (18 decimals).
 */
export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const islToken = await env.deploy("ISLToken", {
      account: deployer,
      artifact: artifacts.ISLToken,
      args: [INITIAL_SUPPLY],
    });

    const tokenName = await env.read(islToken, { functionName: "name" });
    const tokenSymbol = await env.read(islToken, { functionName: "symbol" });
    const supply = await env.read(islToken, { functionName: "totalSupply" });

    console.log(`🪙 Deployed ${tokenName} (${tokenSymbol}) with totalSupply=${supply.toString()}`);
  },
  {
    tags: ["ISLToken"],
  },
);
