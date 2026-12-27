/**
 * Chuẩn hóa lỗi Web3 sang thông báo tiếng Việt dễ hiểu (FR-16, NFR-09):
 * - Mã 4001 / UserRejectedRequestError: người dùng từ chối ký giao dịch.
 * - Insufficient funds: số dư ETH không đủ trả giá trị mua và phí gas.
 * - Lỗi custom error từ ISLCrowdsale: InsufficientTokensAvailable, ZeroEthSent.
 */
export function parseISLCrowdsaleError(error: unknown): string {
  const raw =
    error instanceof Error
      ? `${error.name} ${error.message} ${JSON.stringify(error)}`
      : typeof error === "string"
        ? error
        : JSON.stringify(error);
  const lower = raw.toLowerCase();

  if (
    lower.includes("4001") ||
    lower.includes("user rejected") ||
    lower.includes("user denied") ||
    lower.includes("userrejectedrequesterror")
  ) {
    return "Bạn đã từ chối ký giao dịch trên ví (mã 4001).";
  }

  if (lower.includes("insufficient funds")) {
    return "Số dư ETH trong ví không đủ để thanh toán và trả phí gas.";
  }

  if (lower.includes("insufficienttokensavailable")) {
    return "Số lượng ISL còn lại trong kho bán không đủ cho giao dịch này.";
  }

  if (lower.includes("zeroethsent")) {
    return "Vui lòng nhập số lượng ETH lớn hơn 0.";
  }

  if (lower.includes("chain mismatch") || lower.includes("wrong network")) {
    return "Ví đang kết nối sai mạng. Vui lòng chuyển sang mạng mục tiêu.";
  }

  const shortMessage =
    typeof error === "object" && error !== null && "shortMessage" in error
      ? String((error as { shortMessage?: unknown }).shortMessage)
      : error instanceof Error
        ? error.message
        : "Đã xảy ra lỗi không xác định khi gửi giao dịch.";

  return `Giao dịch thất bại: ${shortMessage}`;
}
