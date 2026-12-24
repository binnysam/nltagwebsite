import { notFound } from "next/navigation";
import { StatusBadge } from "@/design-system/components";
import { can } from "@/server/policy/permissions";
import { moduleBySegment } from "@/server/cms/registry";
import { publishBlocker } from "@/server/cms/rules";
import { requireStaffPage } from "../../_lib/staff";
import { emptyValues, formModule, mediaChoices, usesPictures } from "../../_lib/form-values";
import { AdminShell } from "../../_components/AdminShell";
import { ContentEditor } from "../../_components/ContentEditor.client";

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }) {
  const mod = moduleBySegment((await params).module);
  return { title: mod ? `New ${mod.singular}` : "Not found" };
}

export default async function NewItemPage({ params }: { params: Promise<{ module: string }> }) {
  const mod = moduleBySegment((await params).module);
  if (!mod) notFound();
  const ctx = await requireStaffPage("content.draft.edit");
  const media = usesPictures(mod.type) ? await mediaChoices(ctx) : [];
  const isPublisher = can(ctx.actor.principal, "content.publish");
  const blocker = isPublisher ? publishBlocker({ type: mod.type, testimonyPermission: null }) : null;
  return (
    <AdminShell ctx={ctx}>
      <h1 className="ds-visually-hidden">New {mod.singular}</h1>
      <ContentEditor
        mod={formModule(mod)} values={emptyValues()} status={<StatusBadge tone="neutral">Draft</StatusBadge>} published={false} readOnly={false} pictures={media}
        canSubmit={can(ctx.actor.principal, "content.submit_for_review")} canPublish={isPublisher && !blocker} isPublisher={isPublisher}
      />
    </AdminShell>
  );
}
