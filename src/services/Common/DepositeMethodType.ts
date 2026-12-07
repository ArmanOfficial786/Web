import { DepositeMethodTypeResponse } from "types/api/api";
import { apiClient } from "../apiClient";

const depositeMethodTypeService = {
  getAll: async (): Promise<DepositeMethodTypeResponse[]> => {
    const response =
      await apiClient.api.depositeMethodTypeGetDepositeMethodTypeList({});
    return response.data.data ?? [];
  },
};

export default depositeMethodTypeService;
