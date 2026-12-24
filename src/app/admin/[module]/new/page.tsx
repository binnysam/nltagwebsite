import { notFound } from "next/navigation";
import { StatusBadge } from "@/design-system/components";
import { can } from "@/server/policy/permissions";
import { moduleBySegment } from "@/server/cms/registry";
import { requireStaffPage } from "../../_lib/staff";
import { emptyValues, formModule, mediaChoices, usesPictures } from "../../_lib/form-values";
import { AdminShell } from "../../_components/AdminShell";
import { ArticleEditor } from "../../_components/ArticleEditor.client";
import { ContentForm } from "../../_components/ContentForm.client";
import { PageHead } from "../../_components/parts";

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }) {
  const mod = moduleBySegment((await params).module);
  return { title: mod ? `New ${mod.singular}` : "Not found" };
}

export default async function NewItemPage({ params }: { params: Promise<{ module: string }> }) {
  const mod = moduleBySegment((await params).module);
  if (!mod) notFound();
  const ctx = await requireStaffPage("content.draft.edit");
  const media = usesPictures(mod.type) ? await mediaChoices(ctx) : [];
  if (mod.type === "ARTICLE") {
    return (
      <AdminShell ctx={ctx}>
        <h1 className="ds-visually-hidden">New article</h1>
        <ArticleEditor
          values={emptyValues()} status={<StatusBadge tone="neutral">Draft</StatusBadge>} published={false} readOnly={false} pictures={media}
          canSubmit={can(ctx.actor.principal, "content.submit_for_review")} canPublish={can(ctx.actor.principal, "content.publish")}
        />
      </AdminShell>
    );
  }
  return (
    <AdminShell ctx={ctx}>
      <PageHead title={`New ${mod.singular}`} lead="Fill in Tamil, English or both. Each language is published only when it has a title." back={{ href: `/admin/${mod.segment}`, label: mod.label }} />
      <ContentForm mod={formModule(mod)} values={emptyValues()} readOnly={false} isPublisher={can(ctx.actor.principal, "content.publish")} media={media} />
    </AdminShell>
  );
}
