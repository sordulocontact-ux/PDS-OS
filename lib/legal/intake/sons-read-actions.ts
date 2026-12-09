"use server";

import { z } from "zod";

import { legalSonsPeopleInstructions } from "@/lib/ai/instructions/legal-intake";
import { extract } from "@/lib/ai/llm";
import {
  providerFailure,
  type ProviderFailure,
} from "@/lib/ai/provider-failure";
import { legalSonsPeopleSchema } from "@/lib/ai/schemas/legal-intake";
import { verbatimFrom } from "@/lib/assistant/verbatim";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import { catalogIdSchema } from "@/lib/catalog/schemas";
import { beatmakerRoles, saysBeatmaker } from "@/lib/legal/intake/roles";
import { loadSonsForm } from "@/lib/legal/intake/sons-queries";
import { getProject } from "@/lib/projects/queries";
import { normalizeSearch } from "@/lib/utils/search";

async function guard(projectId: string) {
  const access = await requireApproved();
  if (!can(access, "manage_legal")) return false;
  return (await getProject(projectId)) !== null;
}

export type SonsReading =
  | {
      ok: true;
      // By master: who PO read, with their roles and the words.
      people: Record<
        string,
        Array<{ name: string; roles: ContributorRole[]; quote: string | null }>
      >;
    }
  | ProviderFailure
  | { ok: false; error: "forbidden" };

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * « Dicter ou coller »: PO reads who did what on the sons, in one text; the
 * code keeps a son only when it is one of the project's, a name only when
 * it is written in the text, never a performance (the guests are the
 * creation's). Nothing is written: the form is filled, the person corrects
 * it line by line and saves it.
 */
export async function readSonsPeople(input: {
  projectId: string;
  text: string;
}): Promise<SonsReading> {
  const parsed = z
    .object({
      projectId: catalogIdSchema,
      text: z.string().trim().min(1).max(4000),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, error: "forbidden" };
  if (!(await guard(parsed.data.projectId)))
    return { ok: false, error: "forbidden" };
  const form = await loadSonsForm(parsed.data.projectId);
  const { text } = parsed.data;
  const data = [
    `<sons>\n${form.sons.map((s) => escape(s.label)).join("\n")}\n</sons>`,
    `<answer>\n${escape(text)}\n</answer>`,
  ].join("\n");
  const found = verbatimFrom([text]);
  try {
    const { output } = await extract(
      legalSonsPeopleSchema,
      data,
      legalSonsPeopleInstructions,
    );
    const people: Record<
      string,
      Array<{ name: string; roles: ContributorRole[]; quote: string | null }>
    > = {};
    for (const item of output.sons) {
      const key = normalizeSearch(item.title);
      const son =
        form.sons.find((s) => normalizeSearch(s.label) === key) ??
        (form.sons.length === 1 ? form.sons[0] : undefined);
      if (!son) continue;
      for (const person of item.people) {
        const name = found.quote(person.name);
        if (!name) continue;
        const read = saysBeatmaker(person.quote)
          ? beatmakerRoles(person.roles)
          : person.roles;
        const roles = read.filter(
          (r): r is ContributorRole => r !== "performer",
        );
        if (roles.length === 0) continue;
        (people[son.masterId] ??= []).push({
          name,
          roles,
          quote: found.quote(person.quote),
        });
      }
    }
    return { ok: true, people };
  } catch (error) {
    console.error("readSonsPeople:", error);
    return providerFailure(error);
  }
}
