// The props an old step page took (PageProps), now that its body is a
// component rendered inside a point of the Marketing (03/12/2026).

export type SearchQuery = Record<string, string | string[] | undefined>;

export type ProjectStepProps = {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<SearchQuery>;
};

export type DeliverableStepProps = {
  params: Promise<{ projectId: string; deliverableId: string }>;
  searchParams: Promise<SearchQuery>;
};
