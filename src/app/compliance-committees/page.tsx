import type { Metadata } from "next";
import { PageShell } from "@/components/shell/PageShell";
import { DisclosureLayout } from "@/components/statutory/Statutory";
import { COMPLIANCE_GROUPS, COMPLIANCE_NAV } from "@/lib/statutory/statutory-data";
import { canonical } from "@/lib/seo/public-paths";

export const metadata: Metadata = {
  ...canonical("/compliance-committees"),
  title: "Compliance Committees | WeSchool",
  description: "Statutory compliance committees of WeSchool.",
};

// Same layout as Mandatory Disclosures: one collapsible group per campus.
export default function Page() {
  return (
    <PageShell
      variant="tall"
      title="Compliance Committees"
      image="/statutory/mandatory-disclosure.webp"
      breadcrumbs={[{ label: "Home", href: "/" }, { label: "Compliance Committees" }]}
    >
      <DisclosureLayout active="Compliance Committees" groups={COMPLIANCE_GROUPS} nav={COMPLIANCE_NAV} />
    </PageShell>
  );
}
