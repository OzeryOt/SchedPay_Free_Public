"use client";

import * as React from "react";
import { toast } from "sonner";

import { apiClient, ApiError } from "@/config/apiClient";
import { SuccessModel } from "@/models/api-response/successModel";

import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type ServiceCreateRow = {
  name: string;
  amount: number;
  note: string;
  isActive: boolean;
};

type ServiceCreateRequest = ServiceCreateRow[];

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

const turkishTextRegex = /^[A-Za-zÇĞİÖŞÜçğıöşü0-9\s().,+-]+$/;

function emptyRow(): ServiceCreateRow {
  return { name: "", amount: 0, note: "", isActive: true };
}

export default function ServiceCreateMultiPage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];
  type Dict = (typeof i18n)[keyof typeof i18n];

  const validateRow = React.useCallback(
    (r: ServiceCreateRow, dict: Dict) => {
      const errors: Partial<Record<keyof ServiceCreateRow, string>> = {};

      const name = (r.name ?? "").trim();
      if (!name) errors.name = dict.serviceCreateValNameRequired;
      else if (name.length < 2) errors.name = dict.serviceCreateValNameMin;
      else if (!turkishTextRegex.test(name)) errors.name = dict.serviceCreateValNameInvalidChars;

      const amount = Number(r.amount);
      if (!Number.isFinite(amount)) errors.amount = dict.serviceCreateValAmountInvalid;
      else if (amount < 0) errors.amount = dict.serviceCreateValAmountMin;

      const note = (r.note ?? "").trim();
      if (note && note.length > 300) errors.note = dict.serviceCreateValNoteMax;

      return errors;
    },
    []
  );

  const isRowValid = (err: Partial<Record<keyof ServiceCreateRow, string>>) => Object.keys(err).length === 0;

  const [saving, setSaving] = React.useState(false);
  const [rows, setRows] = React.useState<ServiceCreateRow[]>([emptyRow()]);
  const [rowErrors, setRowErrors] = React.useState<Record<number, Partial<Record<keyof ServiceCreateRow, string>>>>({});

  const recalcErrors = React.useCallback(
    (nextRows: ServiceCreateRow[], dict: Dict) => {
      const next: Record<number, Partial<Record<keyof ServiceCreateRow, string>>> = {};
      nextRows.forEach((r, idx) => {
        const e = validateRow(r, dict);
        if (!isRowValid(e)) next[idx] = e;
      });
      setRowErrors(next);
    },
    [validateRow]
  );

  React.useEffect(() => {
    recalcErrors(rows, t);
  }, [rows, t, recalcErrors]);

  const addRow = () => setRows((prev) => [...prev, emptyRow()]);
  const removeRow = (idx: number) => setRows((prev) => prev.filter((_, i) => i !== idx));

  const updateRow = <K extends keyof ServiceCreateRow>(idx: number, key: K, value: ServiceCreateRow[K]) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, [key]: value } : r)));
  };

  const hasAnyRow = rows.length > 0;

  const duplicateNameMsg = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const k = (r.name ?? "").trim().toLocaleLowerCase("tr-TR");
      if (!k) continue;
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    const dup = Array.from(m.entries()).find(([, c]) => c > 1);
    return dup ? t.serviceCreateValDuplicateName : null;
  }, [rows, t.serviceCreateValDuplicateName]);

  const formValid = React.useMemo(() => {
    if (!hasAnyRow) return false;
    if (Object.keys(rowErrors).length > 0) return false;

    const unique = new Set<string>();
    for (const r of rows) {
      const name = (r.name ?? "").trim().toLocaleLowerCase("tr-TR");
      if (!name) return false;
      if (unique.has(name)) return false;
      unique.add(name);
    }

    return true;
  }, [hasAnyRow, rowErrors, rows]);

  const onSave = async () => {
    recalcErrors(rows, t);

    if (!formValid) {
      toast.error(duplicateNameMsg ?? t.serviceCreateValFixErrors);
      return;
    }

    const payload: ServiceCreateRequest = rows.map((r) => ({
      name: r.name.trim(),
      amount: round2(Number(r.amount)),
      note: (r.note ?? "").trim(),
      isActive: Boolean(r.isActive),
    }));

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "Service",
          action: "CreateMultiple",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);

      setRows([emptyRow()]);
      setRowErrors({});
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.serviceCreateErrorGeneric;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-8">
      <Card className="rounded-2xl">
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl">{t.serviceCreateTitle}</CardTitle>
            <CardDescription>{t.serviceCreateSubtitle}</CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="rounded-2xl" onClick={addRow} disabled={saving}>
              {t.serviceCreateAddRow}
            </Button>
            <Button className="rounded-2xl" onClick={() => void onSave()} disabled={!formValid || saving}>
              {saving ? t.serviceCreateSaving : t.serviceCreateSave}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {duplicateNameMsg && (
            <div className="rounded-2xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
              {duplicateNameMsg}
            </div>
          )}

          <div className="rounded-2xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.serviceCreateColName}</TableHead>
                  <TableHead className="w-48 text-right">{t.serviceCreateColAmount}</TableHead>
                  <TableHead>{t.serviceCreateColNote}</TableHead>
                  <TableHead className="w-36 text-right">{t.serviceCreateColActive}</TableHead>
                  <TableHead className="w-24 text-right"></TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {rows.map((r, idx) => {
                  const err = rowErrors[idx] ?? {};
                  return (
                    <TableRow key={idx} className={cn(Object.keys(err).length > 0 && "bg-destructive/5")}>
                      <TableCell className="align-top">
                        <div className="space-y-2">
                          <Input
                            value={r.name}
                            onChange={(e) => updateRow(idx, "name", e.target.value)}
                            placeholder={t.serviceCreateNamePlaceholder}
                            className={cn("rounded-2xl", err.name && "border-destructive")}
                            autoComplete="off"
                          />
                          <FieldError message={err.name} />
                        </div>
                      </TableCell>

                      <TableCell className="align-top">
                        <div className="space-y-2">
                          <Input
                            inputMode="decimal"
                            value={String(r.amount ?? "")}
                            onChange={(e) => {
                              const v = e.target.value.replace(",", ".");
                              const n = v === "" ? 0 : Number(v);
                              updateRow(idx, "amount", Number.isFinite(n) ? n : 0);
                            }}
                            className={cn("rounded-2xl text-right", err.amount && "border-destructive")}
                            placeholder="0"
                            autoComplete="off"
                          />
                          <FieldError message={err.amount} />
                        </div>
                      </TableCell>

                      <TableCell className="align-top">
                        <div className="space-y-2">
                          <Textarea
                            value={r.note ?? ""}
                            onChange={(e) => updateRow(idx, "note", e.target.value)}
                            className={cn("min-h-10 rounded-2xl", err.note && "border-destructive")}
                            placeholder={t.serviceCreateNotePlaceholder}
                          />
                          <FieldError message={err.note} />
                        </div>
                      </TableCell>

                      <TableCell className="align-top">
                        <div className="flex items-center justify-end gap-2 pt-2">
                          <Label className="text-xs text-muted-foreground">{t.serviceCreateActiveLabel}</Label>
                          <Switch checked={Boolean(r.isActive)} onCheckedChange={(v) => updateRow(idx, "isActive", v)} />
                        </div>
                      </TableCell>

                      <TableCell className="align-top text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          className="rounded-2xl"
                          disabled={saving || rows.length <= 1}
                          onClick={() => removeRow(idx)}
                        >
                          {t.serviceCreateDeleteRow}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">
                      {t.serviceCreateNoRows}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Separator />

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-xs text-muted-foreground">
              {t.serviceCreateTotalRows}: <span className="font-medium">{rows.length}</span>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="rounded-2xl"
                disabled={saving}
                onClick={() => {
                  setRows([emptyRow()]);
                  setRowErrors({});
                }}
              >
                {t.serviceCreateClear}
              </Button>
              <Button className="rounded-2xl" disabled={!formValid || saving} onClick={() => void onSave()}>
                {saving ? t.serviceCreateSaving : t.serviceCreateSave}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
