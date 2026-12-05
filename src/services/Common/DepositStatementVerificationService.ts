import type {
  DepositStatementVerifyRequestDto,
  VerificationStatusDto,
} from "types/api/api";
import { apiClient } from "../apiClient";

const depositStatementVerifyService = {
  getStatus: async (
    mamAccountOpeningId: number,
  ): Promise<VerificationStatusDto | null> => {
    const response =
      await apiClient.api.depositStatementVerifyStatusDetail(
        mamAccountOpeningId,
      );
    return response.data.data ?? null;
  },

  verify: async (
    payload: DepositStatementVerifyRequestDto,
  ): Promise<VerificationStatusDto | null> => {
    const response =
      await apiClient.api.depositStatementVerifyVerifyCreate(payload);
    return response.data.data ?? null;
  },
};

export default depositStatementVerifyService;
