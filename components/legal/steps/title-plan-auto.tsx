"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { toast } from "@/components/ui/toast";
import { addLegalPlanItems } from "@/lib/legal/plan/actions";

/** A title whose démarches the launched plan does not hold yet (credited by
 * someone else than the project's owner): added as the owner arrives. */
export function TitlePlanAuto({
  projectId,
  masterId,
}: {
  projectId: string;
  masterId: string;
}) {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void addLegalPlanItems(projectId, masterId).then((result) => {
      if (!result.ok) return void toast.error(result.error);
      router.refresh();
    });
  }, [projectId, masterId, router]);
  return null;
}
