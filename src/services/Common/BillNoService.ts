import type { BillNoOptionResponse } from "types/api/api";
import { apiClient } from "../apiClient";

export interface BillNoLookupResponse {
  id: number;
  billNo: string;
}

const billNoService = {
  getAll: async (): Promise<BillNoLookupResponse[]> => {
    const response = await apiClient.api.billNoListList();
    const items: BillNoOptionResponse[] = response.data.data ?? [];

    return items
      .filter(
        (bill): bill is BillNoOptionResponse & { id: number; billNo: string } =>
          Boolean(bill?.billNo) && bill?.id != null,
      )
      .map(({ id, billNo }) => ({ id, billNo }));
  },
};

export default billNoService;
