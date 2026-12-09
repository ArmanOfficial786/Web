"use client";

import DropDown from "@/components/form/DropDown";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import FieldRow from "@/utilis/FieldRow";
import { useEffect } from "react";
import type { Control, FieldValues, Path } from "react-hook-form";

interface BillNoFieldProps<T extends FieldValues> {
  control: Control<T>;
  billNoFieldName: Path<T>;
  label?: string;
}

export default function BillNoField<T extends FieldValues>({
  control,
  billNoFieldName,
  label = "Bill No",
}: BillNoFieldProps<T>) {
  const { fetchBillNos, billNoOptions, billNoLoading } = useReportFormContext();

  useEffect(() => {
    void fetchBillNos();
  }, [fetchBillNos]);

  return (
    <FieldRow label={label}>
      <DropDown
        name={billNoFieldName}
        control={control}
        label={label}
        options={billNoOptions}
        fullWidth
        disabled={billNoLoading}
      />
    </FieldRow>
  );
}
