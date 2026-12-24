import { can } from "@/server/policy/permissions";
import { listMedia } from "@/server/cms/service";
import { toPicture } from "../_lib/form-values";
import { requireStaffPage } from "../_lib/staff";
import { AdminShell } from "../_components/AdminShell";
import { MediaLibrary } from "../_components/pictures.client";
import { PageHead, ResultNotice, one } from "../_components/parts";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const ctx = await requireStaffPage();
  const sp = await searchParams;
  const items = await listMedia(ctx);
  return (
    <AdminShell ctx={ctx}>
      <ResultNotice done={one(sp.done)} error={one(sp.error)} />
      <MediaLibrary
        head={<PageHead title="Media" lead="Pictures for articles, sermons, music and ministries." />}
        pictures={items.map(toPicture)} canUpload={can(ctx.actor.principal, "media.upload")} canDelete={can(ctx.actor.principal, "content.publish")}
      />
    </AdminShell>
  );
}
