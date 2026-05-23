import { bootstrapProfile } from "@/lib/auth";

export default async function AuthedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await bootstrapProfile();
  return <div className="mx-auto max-w-6xl px-4 py-6">{children}</div>;
}
