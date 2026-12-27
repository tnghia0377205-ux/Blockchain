import { artifacts, deployScript } from "../rocketh/deploy.js";

const CROWDSALE_RATE = 1_000n; // 1 ETH = 1.000 ISL
const TOKENS_FOR_SALE = 500_000n * 10n ** 18n; // 500.000 ISL đưa vào kho bán

/**
 * Triển khai ISLCrowdsale và nạp sẵn 500.000 ISL từ ví deployer vào kho bán (idempotent).
 */
export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;
    const islToken = env.get("ISLToken");

    const crowdsale = await env.deploy("ISLCrowdsale", {
      account: deployer,
      artifact: artifacts.ISLCrowdsale,
      args: [islToken.address, CROWDSALE_RATE, deployer],
    });

    const currentBalance = await env.read(islToken, {
      functionName: "balanceOf",
      args: [crowdsale.address],
    });

    if (currentBalance === 0n) {
      await env.execute(islToken, {
        account: deployer,
        functionName: "transfer",
        args: [crowdsale.address, TOKENS_FOR_SALE],
      });
      console.log(`🏦 Funded ISLCrowdsale (${crowdsale.address}) with 500,000 ISL at rate 1 ETH = 1,000 ISL`);
    }
  },
  {
    dependencies: ["ISLToken"],
    tags: ["ISLCrowdsale"],
  },
);
