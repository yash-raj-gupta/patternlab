import { GlassCard, PanelHeader } from "@/components/glass-card";
import { Breadcrumb } from "@/components/breadcrumb";
import { requireUserId } from "@/lib/auth";
import { getProfileByUserId } from "@/db/queries/profiles";
import { SettingsForm } from "./form";

export default async function SettingsPage() {
  const userId = await requireUserId();
  const profile = await getProfileByUserId(userId);

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: "settings" }]} />

      <header>
        <h1 className="font-mono text-2xl font-bold text-[var(--color-fg)]">
          <span className="text-[var(--color-accent-green)]">$</span> vim ~/.profile
        </h1>
        <p className="mt-1 font-mono text-xs text-[var(--color-fg-muted)]">
          // public profile + practice metadata
        </p>
      </header>

      <GlassCard className="!p-0">
        <PanelHeader title="profile.toml" />
        <div className="px-5 py-5">
          <SettingsForm
            initial={{
              username: profile?.username ?? "",
              displayName: profile?.displayName ?? "",
              bio: profile?.bio ?? "",
              isPublic: profile?.isPublic ?? true,
              targetRole: profile?.targetRole ?? "",
              targetDate: profile?.targetDate ?? "",
              timezone: profile?.timezone ?? "UTC",
            }}
          />
        </div>
      </GlassCard>
    </div>
  );
}
