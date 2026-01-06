"use client";

import { ServiceCombobox } from "@/components/ui/custom/service-combobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiClient, ApiError } from "@/config/apiClient";
import { i18n } from "@/config/language/i18n";
import { useLanguageContext } from "@/config/language/language-context";
import { SuccessModel, SuccessModelWithData } from "@/models/api-response/successModel";

import { Plus, Save, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type CustomerLookupResponse = {
  key: string;
  name: string;
  surname: string;
  email?: string | null;
};

type ServiceListItem = {
  key: string;
  name: string;
  price: number;
};

type AppointmentCreateRequest = {
  title: string;
  customerKey: string;
  appointmentDate: string;
  note: string;
  services: {
    serviceKey: string;
    count: number;
  }[];
};

function isoLocalNowPlus(minutes = 60) {
  const d = new Date(Date.now() + minutes * 60_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-40 rounded-3xl" />
      <Skeleton className="h-56 rounded-3xl" />
    </div>
  );
}

export default function AppointmentCreatePage() {
  const { lang } = useLanguageContext();
  const t = i18n[lang];

  const [bootLoading, setBootLoading] = useState(true);

  const [phone, setPhone] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [customer, setCustomer] = useState<CustomerLookupResponse | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [servicesLoading, setServicesLoading] = useState(false);
  const [services, setServices] = useState<ServiceListItem[]>([]);

  const [title, setTitle] = useState("");
  const [appointmentDate, setAppointmentDate] = useState(isoLocalNowPlus(120));
  const [note, setNote] = useState("");

  const [rows, setRows] = useState<Array<{ serviceKey: string; count: number }>>([{ serviceKey: "", count: 1 }]);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const ac = apiClient.createAbortController();

    (async () => {
      setBootLoading(true);
      setServicesLoading(true);
      try {
        const list = await apiClient.get<SuccessModelWithData<ServiceListItem[]>>({
          controller: "Service",
          action: "GetDropdown",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        });

        setServices(Array.isArray(list.data) ? list.data : []);
      } catch {
        setServices([]);
      } finally {
        setServicesLoading(false);
        setBootLoading(false);
      }
    })();

    return () => ac.abort();
  }, []);

  const normalizedPhone = useMemo(() => phone.replace(/\D/g, ""), [phone]);

  const selectedServiceKeys = useMemo(() => new Set(rows.map((x) => x.serviceKey).filter(Boolean)), [rows]);

  const canLookup = normalizedPhone.length >= 9;

  const lookupCustomer = async () => {
    setLookupError(null);
    setCustomer(null);

    if (!canLookup) {
      setLookupError(t.appointmentCreatePhoneMinLengthError);
      return;
    }

    const ac = apiClient.createAbortController();
    setLookupLoading(true);
    try {
      const c = await apiClient.get<SuccessModelWithData<CustomerLookupResponse>>({
        controller: "Customer",
        action: "GetByPhone",
        loginHeader: true,
        timeoutMs: 20000,
        retry: { count: 1, delayMs: 600 },
        signal: ac.signal,
        params: { phone: normalizedPhone },
      });

      if (c?.data?.key) {
        setCustomer(c.data);
        setLookupError(null);
      } else {
        setLookupError(t.appointmentCreateCustomerNotFound);
      }
    } catch {
      setLookupError(t.appointmentCreateCustomerLookupFailed);
    } finally {
      setLookupLoading(false);
    }
  };

  const addRow = () => setRows((p) => [...p, { serviceKey: "", count: 1 }]);

  const removeRow = (idx: number) => setRows((p) => p.filter((_, i) => i !== idx));

  const updateRow = (idx: number, patch: Partial<{ serviceKey: string; count: number }>) =>
    setRows((p) => p.map((x, i) => (i === idx ? { ...x, ...patch } : x)));

  const validate = (): string | null => {
    if (!customer?.key) return t.appointmentCreateRequireCustomerBeforeSave;
    if (!title.trim()) return t.appointmentCreateTitleRequired;
    if (!appointmentDate) return t.appointmentCreateDateRequired;

    const used = rows.filter((r) => r.serviceKey);
    if (used.length === 0) return t.appointmentCreateAtLeastOneService;

    for (const r of used) {
      if (!r.count || r.count <= 0) return t.appointmentCreateQuantityMinError;
    }

    const keys = used.map((x) => x.serviceKey);
    const uniq = new Set(keys);
    if (uniq.size !== keys.length) return t.appointmentCreateDuplicateServiceError;

    return null;
  };

  const onSave = async () => {
    setFormError(null);

    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }

    const payload: AppointmentCreateRequest = {
      title: title.trim(),
      customerKey: customer!.key,
      appointmentDate: new Date(appointmentDate).toISOString(),
      note: note ?? "",
      services: rows.filter((x) => x.serviceKey).map((x) => ({ serviceKey: x.serviceKey, count: Number(x.count) })),
    };

    const ac = apiClient.createAbortController();
    setSaving(true);
    try {
      const res = await apiClient.post<SuccessModel>(
        {
          controller: "Appointment",
          action: "Create",
          loginHeader: true,
          timeoutMs: 20000,
          retry: { count: 1, delayMs: 600 },
          signal: ac.signal,
        },
        payload
      );

      toast.success(res.message);

      setTitle("");
      setNote("");
      setRows([{ serviceKey: "", count: 1 }]);
      setFormError(null);
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      const msg = e instanceof ApiError ? e.message : t.appointmentCreateGenericSaveError;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (bootLoading) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <div>
        <div className="text-xl font-semibold tracking-tight">{t.appointmentCreateTitle}</div>
        <div className="text-sm text-muted-foreground">{t.appointmentCreateSubtitle}</div>
      </div>

      <Card className="rounded-3xl border bg-background/55 backdrop-blur-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold tracking-tight">{t.appointmentCreateCustomerQueryTitle}</CardTitle>
          <Badge variant={customer ? "default" : "secondary"} className="rounded-xl">
            {customer ? t.appointmentCreateVerified : t.appointmentCreateWaiting}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <div className="w-full md:w-96">
              <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateCustomerPhoneLabel}</div>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.appointmentCreateCustomerPhonePlaceholder}
                className="h-10 rounded-2xl"
              />
            </div>

            <Button type="button" className="h-10 rounded-2xl md:mt-5" onClick={lookupCustomer} disabled={lookupLoading || !canLookup}>
              <Search className="mr-2 h-4 w-4" />
              {t.appointmentCreateFetchCustomer}
            </Button>
          </div>

          {lookupError && (
            <div className="rounded-2xl border bg-background/40 p-3 text-sm">
              <span className="text-destructive">{lookupError}</span>
            </div>
          )}

          {customer && (
            <div className="grid gap-3 rounded-2xl border bg-background/40 p-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <div className="text-xs text-muted-foreground">{t.appointmentCreateFullNameLabel}</div>
                <div className="text-sm font-semibold">
                  {customer.name} {customer.surname}
                </div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground">{t.appointmentCreateEmailLabel}</div>
                <div className="text-sm">{customer.email ?? "-"}</div>
              </div>

              <div>
                <div className="text-xs text-muted-foreground">{t.appointmentCreateKeyLabel}</div>
                <div className="break-all text-sm">{customer.key}</div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-3xl border bg-background/55 backdrop-blur-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold tracking-tight">{t.appointmentCreateDetailsTitle}</CardTitle>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" className="h-10 rounded-2xl" onClick={addRow} disabled={servicesLoading}>
              <Plus className="mr-2 h-4 w-4" />
              {t.appointmentCreateAddService}
            </Button>

            <Button type="button" className="h-10 rounded-2xl" onClick={onSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {t.appointmentCreateSave}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {formError && (
            <div className="rounded-2xl border bg-background/40 p-3 text-sm">
              <span className="text-destructive">{formError}</span>
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-2">
              <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateTitleLabel}</div>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.appointmentCreateTitlePlaceholder} className="h-10 rounded-2xl" />
            </div>

            <div>
              <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateDateLabel}</div>
              <Input type="datetime-local" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} className="h-10 rounded-2xl" />
            </div>

            <div className="md:col-span-3">
              <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateNoteLabel}</div>
              <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.appointmentCreateOptionalPlaceholder} className="h-10 rounded-2xl" />
            </div>
          </div>

          <div className="rounded-2xl border bg-background/40 p-3">
            <div className="mb-2 text-sm font-semibold">{t.appointmentCreateServiceItemsTitle}</div>

            {servicesLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 rounded-2xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {rows.map((r, idx) => (
                  <div key={idx} className="flex flex-col gap-2 rounded-2xl border bg-background/30 p-3 md:flex-row md:items-center">
                    <div className="flex-1">
                      <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateServiceLabel}</div>

                      <ServiceCombobox
                        value={r.serviceKey}
                        onChange={(serviceKey) => updateRow(idx, { serviceKey })}
                        options={services}
                        disabledKeys={selectedServiceKeys}
                        placeholder={t.appointmentCreateServicePlaceholder}
                      />
                    </div>

                    <div className="w-full md:w-40">
                      <div className="mb-1 text-xs text-muted-foreground">{t.appointmentCreateQuantityLabel}</div>
                      <Input
                        type="number"
                        min={1}
                        value={r.count}
                        onChange={(e) => updateRow(idx, { count: Number(e.target.value) })}
                        className="h-10 rounded-2xl"
                      />
                    </div>

                    <div className="flex justify-end md:pt-5">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10 rounded-2xl"
                        onClick={() => removeRow(idx)}
                        disabled={rows.length <= 1}
                        aria-label={t.appointmentCreateRemoveAria}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 text-xs text-muted-foreground">{t.appointmentCreateRulesHint}</div>
          </div>

          <div className="rounded-2xl border bg-background/40 p-3 text-xs text-muted-foreground">
            <div className="mb-1 text-sm font-semibold">{t.appointmentCreatePayloadPreviewTitle}</div>
            <pre className="whitespace-pre-wrap wrap-break-word">
{JSON.stringify(
  {
    title,
    customerKey: customer?.key ?? "",
    appointmentDate,
    note,
    services: rows.filter((x) => x.serviceKey).map((x) => ({ serviceKey: x.serviceKey, count: x.count })),
  },
  null,
  2
)}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
