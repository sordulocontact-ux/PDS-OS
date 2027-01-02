"use client";

import { useState } from "react";

import { DepositFields } from "@/components/production/montage/deposit-montage";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { productionMontage } from "@/lib/i18n/fr/production-montage";

import { depositByLink } from "./deposit-by-link";

const t = productionMontage.page;

/** The editor's deposit, from their page: a word on this version, then the
 * link of the video or the file itself. */
export function ProviderDeposit({
  token,
  number,
}: {
  token: string;
  number: number;
}) {
  const [said, setSaid] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="montage-said">{t.said}</Label>
        <Input
          id="montage-said"
          value={said}
          placeholder={t.saidPlaceholder}
          maxLength={2000}
          autoComplete="off"
          className="h-10"
          onChange={(e) => setSaid(e.target.value)}
        />
      </div>
      <DepositFields
        number={number}
        main
        pending={pending}
        error={error}
        onError={setError}
        onDeposit={async (media) => {
          setPending(true);
          try {
            const result = await depositByLink({
              token,
              notes: said,
              ...media,
            });
            if (!result.ok) return setError(result.error);
            toast.success(t.sent(result.number));
          } finally {
            setPending(false);
          }
        }}
      />
    </div>
  );
}
