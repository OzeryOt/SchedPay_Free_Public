"use client";

import {Button} from "@/components/ui/button";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn} from "@/lib/utils";
import {Check, ChevronsUpDown} from "lucide-react";
import * as React from "react";

export type ServiceOption = {
  key: string;
  name: string;
  price: number;
};

type Props = {
  value: string;
  onChange: (serviceKey: string) => void;
  options: ServiceOption[];
  disabledKeys?: Set<string>;
  placeholder?: string;
};

export function ServiceCombobox(
  {
    value,
    onChange,
    options,
    disabledKeys,
    placeholder = "Servis seçiniz...",
  }: Props) {
  const [open, setOpen] = React.useState(false);

  const selected = React.useMemo(
    () => options.find((x) => x.key === value) ?? null,
    [options, value]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-10 w-full justify-between rounded-2xl"
        >
          {selected ? (
            <span className="truncate">
              {selected.name} - {selected.price} TL
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-60"/>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command>
          <CommandInput placeholder="Ara: servis adı..."/>
          <CommandList>
            <CommandEmpty>Kayıt bulunamadı.</CommandEmpty>

            <CommandGroup>
              {options.map((s) => {
                const isDisabled = disabledKeys?.has(s.key) && s.key !== value;

                return (
                  <CommandItem
                    key={s.key}
                    value={`${s.name} ${s.price}`}
                    disabled={isDisabled}
                    onSelect={() => {
                      if (isDisabled) return;
                      onChange(s.key);
                      setOpen(false);
                    }}
                    className={cn(isDisabled && "opacity-50")}
                  >
                    <Check
                      className={cn("mr-2 h-4 w-4", value === s.key ? "opacity-100" : "opacity-0")}
                    />
                    <span className="truncate">{s.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {s.price} TL
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
