"use client";

import { useEffect, useMemo, useState } from "react";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { formatEther, formatUnits, parseEther } from "viem";
import {
  useAccount,
  useBalance,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  ArrowTopRightOnSquareIcon,
  BanknotesIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  WalletIcon,
} from "@heroicons/react/24/outline";
import { RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { ISL_CROWDSALE_ABI, ISL_TOKEN_ABI, resolveISLContractAddress } from "~~/contracts/islAbis";
import { useTargetNetwork } from "~~/hooks/scaffold-eth";
import { parseISLCrowdsaleError } from "~~/utils/islErrorParser";
import { getBlockExplorerTxLink } from "~~/utils/scaffold-eth";

const TARGET_SALE_CAP = 500_000n * 10n ** 18n;
const QUICK_ETH_AMOUNTS = ["0.01", "0.1", "0.5", "1"];

const CrowdsalePage: NextPage = () => {
  const { address: connectedAddress, isConnected, chain } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const { switchChain, isPending: isSwitchingChain } = useSwitchChain();

  const [ethInput, setEthInput] = useState("0.01");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined);

  const isWrongNetwork = Boolean(isConnected && chain && chain.id !== targetNetwork.id);

  const crowdsaleAddress = resolveISLContractAddress(
    targetNetwork.id,
    "ISLCrowdsale",
    process.env.NEXT_PUBLIC_ISL_CROWDSALE_ADDRESS,
  );
  const tokenAddress = resolveISLContractAddress(
    targetNetwork.id,
    "ISLToken",
    process.env.NEXT_PUBLIC_ISL_TOKEN_ADDRESS,
  );

  const { data: ethBalance, refetch: refetchEthBalance } = useBalance({
    address: connectedAddress,
    chainId: targetNetwork.id,
  });

  const { data: rateData } = useReadContract({
    address: crowdsaleAddress,
    abi: ISL_CROWDSALE_ABI,
    functionName: "rate",
    chainId: targetNetwork.id,
    query: { enabled: Boolean(crowdsaleAddress) },
  });

  const { data: tokensAvailableData, refetch: refetchAvailable } = useReadContract({
    address: crowdsaleAddress,
    abi: ISL_CROWDSALE_ABI,
    functionName: "tokensAvailable",
    chainId: targetNetwork.id,
    query: { enabled: Boolean(crowdsaleAddress), refetchInterval: 5000 },
  });

  const { data: weiRaisedData, refetch: refetchRaised } = useReadContract({
    address: crowdsaleAddress,
    abi: ISL_CROWDSALE_ABI,
    functionName: "weiRaised",
    chainId: targetNetwork.id,
    query: { enabled: Boolean(crowdsaleAddress), refetchInterval: 5000 },
  });

  const { data: userIslBalance, refetch: refetchUserIsl } = useReadContract({
    address: tokenAddress,
    abi: ISL_TOKEN_ABI,
    functionName: "balanceOf",
    args: connectedAddress ? [connectedAddress] : undefined,
    chainId: targetNetwork.id,
    query: { enabled: Boolean(tokenAddress && connectedAddress), refetchInterval: 5000 },
  });

  const { writeContractAsync, isPending: isSigning } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash: txHash,
    chainId: targetNetwork.id,
  });

  useEffect(() => {
    if (isConfirmed) {
      setStatusMessage("Mua InSecLab Token (ISL) thành công! Số dư đã được cập nhật.");
      void Promise.all([refetchAvailable(), refetchRaised(), refetchUserIsl(), refetchEthBalance()]);
    }
  }, [isConfirmed, refetchAvailable, refetchRaised, refetchUserIsl, refetchEthBalance]);

  const effectiveRate = rateData ?? 1_000n;
  const parsedEth = useMemo(() => {
    try {
      if (!ethInput || Number(ethInput) <= 0) return null;
      return parseEther(ethInput);
    } catch {
      return null;
    }
  }, [ethInput]);

  const estimatedIsl = useMemo(() => {
    if (!parsedEth) return "0";
    return Number(formatUnits(parsedEth * effectiveRate, 18)).toLocaleString("en-US", {
      maximumFractionDigits: 4,
    });
  }, [parsedEth, effectiveRate]);

  const soldProgressPercent = useMemo(() => {
    if (tokensAvailableData === undefined || TARGET_SALE_CAP === 0n) return 0;
    const sold = TARGET_SALE_CAP > tokensAvailableData ? TARGET_SALE_CAP - tokensAvailableData : 0n;
    return Number((sold * 10000n) / TARGET_SALE_CAP) / 100;
  }, [tokensAvailableData]);

  const explorerLink = txHash ? getBlockExplorerTxLink(targetNetwork.id, txHash) : "";

  const handleBuyTokens = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setTxHash(undefined);

    if (!isConnected) {
      setErrorMessage("Vui lòng kết nối ví trước khi mua token.");
      return;
    }
    if (isWrongNetwork) {
      setErrorMessage(`Ví đang ở sai mạng. Vui lòng chuyển sang ${targetNetwork.name}.`);
      return;
    }
    if (!crowdsaleAddress) {
      setErrorMessage("Chưa có địa chỉ hợp đồng ISLCrowdsale trên mạng này. Hãy deploy trước.");
      return;
    }
    if (!parsedEth || parsedEth <= 0n) {
      setErrorMessage("Vui lòng nhập số lượng ETH hợp lệ (lớn hơn 0).");
      return;
    }
    if (ethBalance && parsedEth > ethBalance.value) {
      setErrorMessage("Số dư ETH trong ví không đủ để thanh toán và trả phí gas.");
      return;
    }

    try {
      setStatusMessage("Đang chờ bạn xác nhận chữ ký giao dịch trên ví...");
      const hash = await writeContractAsync({
        address: crowdsaleAddress,
        abi: ISL_CROWDSALE_ABI,
        functionName: "buyTokens",
        value: parsedEth,
      });
      setTxHash(hash);
      setStatusMessage("Đã gửi giao dịch! Đang chờ Blockchain xác nhận block...");
    } catch (error) {
      setStatusMessage(null);
      setErrorMessage(parseISLCrowdsaleError(error));
    }
  };

  return (
    <div className="flex flex-col items-center grow py-10 px-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header & Wallet summary */}
        <div className="bg-base-100 border border-base-300 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="badge badge-primary badge-sm mb-2">InSecLab Token ICO • ERC-20</span>
            <h1 className="text-3xl font-bold">Crowdsale Mua Token ISL</h1>
            <p className="text-sm text-base-content/70 mt-1">
              Mạng mục tiêu: <span className="font-semibold">{targetNetwork.name}</span> (Chain ID: {targetNetwork.id})
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2">
            {isConnected && connectedAddress ? (
              <>
                <Address address={connectedAddress} chain={targetNetwork} />
                <div className="text-xs text-base-content/80 flex gap-3">
                  <span>
                    ETH: <strong>{ethBalance ? Number(formatEther(ethBalance.value)).toFixed(4) : "0.0000"} ETH</strong>
                  </span>
                  <span>
                    ISL:{" "}
                    <strong>
                      {userIslBalance !== undefined
                        ? Number(formatUnits(userIslBalance, 18)).toLocaleString("en-US", {
                            maximumFractionDigits: 2,
                          })
                        : "0"}{" "}
                      ISL
                    </strong>
                  </span>
                </div>
              </>
            ) : (
              <RainbowKitCustomConnectButton />
            )}
          </div>
        </div>

        {/* Wrong Network Warning (FR-16) */}
        {isWrongNetwork && (
          <div role="alert" className="alert alert-warning rounded-2xl">
            <ExclamationTriangleIcon className="h-6 w-6 shrink-0" />
            <div className="flex-1">
              <h3 className="font-bold">Sai mạng Blockchain (Wrong Network)</h3>
              <p className="text-sm">
                Ví của bạn đang kết nối tới <strong>{chain?.name}</strong>. Vui lòng chuyển sang{" "}
                <strong>{targetNetwork.name}</strong> để giao dịch.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-neutral"
              disabled={isSwitchingChain}
              onClick={() => switchChain({ chainId: targetNetwork.id })}
            >
              {isSwitchingChain ? "Đang chuyển..." : `Chuyển sang ${targetNetwork.name}`}
            </button>
          </div>
        )}

        {/* Contract not deployed notice */}
        {!crowdsaleAddress && (
          <div role="alert" className="alert alert-info rounded-2xl">
            <WalletIcon className="h-6 w-6 shrink-0" />
            <div className="text-sm">
              <strong>Chưa phát hiện địa chỉ ISLCrowdsale trên {targetNetwork.name}.</strong> Hãy chạy{" "}
              <code>yarn deploy</code> ở môi trường local hoặc đặt <code>NEXT_PUBLIC_ISL_CROWDSALE_ADDRESS</code> và{" "}
              <code>NEXT_PUBLIC_ISL_TOKEN_ADDRESS</code> trong <code>packages/nextjs/.env.local</code>.
            </div>
          </div>
        )}

        {/* Realtime Metrics (FR-14) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat bg-base-100 border border-base-300 rounded-2xl shadow-sm">
            <div className="stat-title">Tỷ giá mở bán (1 ETH)</div>
            <div className="stat-value text-primary text-2xl">{Number(effectiveRate).toLocaleString("en-US")} ISL</div>
            <div className="stat-desc">Cố định trong hợp đồng ISLCrowdsale</div>
          </div>

          <div className="stat bg-base-100 border border-base-300 rounded-2xl shadow-sm">
            <div className="stat-title">Số lượng ISL khả dụng</div>
            <div className="stat-value text-2xl">
              {tokensAvailableData !== undefined
                ? Number(formatUnits(tokensAvailableData, 18)).toLocaleString("en-US", {
                    maximumFractionDigits: 2,
                  })
                : "500,000"}{" "}
              ISL
            </div>
            <div className="stat-desc">Đã bán: {soldProgressPercent.toFixed(2)}% trên 500,000 ISL</div>
          </div>

          <div className="stat bg-base-100 border border-base-300 rounded-2xl shadow-sm">
            <div className="stat-title">Tổng ETH đã huy động</div>
            <div className="stat-value text-secondary text-2xl">
              {weiRaisedData !== undefined ? Number(formatEther(weiRaisedData)).toFixed(4) : "0.0000"} ETH
            </div>
            <div className="stat-desc">Cập nhật tự động mỗi 5 giây</div>
          </div>
        </div>

        {/* Buy Form (FR-15) */}
        <div className="bg-base-100 border border-base-300 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BanknotesIcon className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-bold">Mua Token ISL trực tiếp</h2>
          </div>

          <form onSubmit={handleBuyTokens} className="space-y-4">
            <div>
              <label htmlFor="ethAmount" className="label">
                <span className="label-text font-medium">Nhập số lượng ETH muốn mua</span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="ethAmount"
                  type="number"
                  step="any"
                  min="0"
                  placeholder="Ví dụ: 0.01"
                  value={ethInput}
                  onChange={e => setEthInput(e.target.value)}
                  className="input input-bordered w-full text-lg"
                />
                <div className="flex gap-1.5">
                  {QUICK_ETH_AMOUNTS.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      className={`btn btn-sm h-auto ${ethInput === preset ? "btn-primary" : "btn-outline"}`}
                      onClick={() => setEthInput(preset)}
                    >
                      {preset} ETH
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-base-200 rounded-xl p-4 flex items-center justify-between">
              <span className="text-sm text-base-content/70">Số lượng token dự kiến nhận được:</span>
              <span className="text-xl font-bold text-primary">{estimatedIsl} ISL</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full text-base"
              disabled={isSigning || isConfirming || isWrongNetwork || !crowdsaleAddress}
            >
              {isSigning
                ? "Đang chờ ký trên ví..."
                : isConfirming
                  ? "Đang xác nhận trên Blockchain..."
                  : `Mua ${estimatedIsl} ISL`}
            </button>
          </form>

          {/* Transaction Status & Explorer Link */}
          {statusMessage && (
            <div role="status" className="alert alert-success mt-4 rounded-xl">
              <CheckCircleIcon className="h-5 w-5 shrink-0" />
              <div className="flex-1 text-sm">
                <p>{statusMessage}</p>
                {txHash && (
                  <p className="mt-1 font-mono text-xs break-all">
                    TxHash: {txHash}{" "}
                    {explorerLink && (
                      <a
                        href={explorerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link inline-flex items-center gap-1 ml-2 font-sans font-semibold"
                      >
                        Xem trên Explorer <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Error Feedback (FR-16) */}
          {errorMessage && (
            <div role="alert" className="alert alert-error mt-4 rounded-xl">
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
              <span className="text-sm">{errorMessage}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CrowdsalePage;
