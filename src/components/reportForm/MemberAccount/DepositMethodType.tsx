"use client";
import DropDown from "@/components/form/DropDown";
import { useReportFormContext } from "@/contexts/ReportFormContext";
import FieldRow from "@/utilis/FieldRow";
import { useEffect } from "react";
import { Control, FieldValues, Path } from "react-hook-form";

interface DepositMethodTypeFieldProps<T extends FieldValues> {
  control: Control<T>;
  depositMethodTypeFieldName: Path<T>;
}

export default function DepositMethodType<T extends FieldValues>({
  control,
  depositMethodTypeFieldName,
}: DepositMethodTypeFieldProps<T>) {
  const { fetchDepositMethodTypes, depositMethodTypeOptions } =
    useReportFormContext();

  useEffect(() => {
    fetchDepositMethodTypes();
  }, [fetchDepositMethodTypes]);

  return (
    <FieldRow label="Deposit Method">
      <DropDown
        name={depositMethodTypeFieldName}
        control={control}
        label="Deposit Method"
        options={depositMethodTypeOptions}
        fullWidth
      />
    </FieldRow>
  );
}
