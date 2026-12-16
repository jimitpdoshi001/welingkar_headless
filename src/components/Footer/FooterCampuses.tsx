import Link from "next/link";
import { Logo } from "@/assets/svg/Logos";
import { Facebook, Instagram, Twitter, LinkedIn, Youtube } from "@/assets/svg/Icons";
import {
  COMMITTEES_URL,
  FOOTER_CAMPUSES,
  FOOTER_GENERAL,
  FOOTER_QUICK_LINKS,
  type FooterCampus,
  type FooterItem,
} from "@/lib/footer/footer-config";
import { FooterSubscribe } from "./FooterSubscribe";
import { FooterCommittees } from "./FooterCommittees/FooterCommittees";
import styles from "./FooterCampuses.module.scss";

const SOCIAL = [
  { href: "https://www.facebook.com/Welingkar", label: "Facebook", Icon: Facebook },
  { href: "https://www.instagram.com/welingkareducation/", label: "Instagram", Icon: Instagram },
  { href: "https://x.com/welingkarinst", label: "X", Icon: Twitter },
  { href: "https://in.linkedin.com/company/welingkar-fmb", label: "LinkedIn", Icon: LinkedIn },
  { href: "https://www.youtube.com/user/WelingkarInstitute", label: "YouTube", Icon: Youtube },
];

/** Link list; an empty url (no page yet) shows as plain text instead of a dead link. */
function LinkList({ links, campus }: { links: FooterItem[]; campus?: string }) {
  return (
    <ul className={styles.links}>
      {links.map((l) =>
        l.url === COMMITTEES_URL ? (
          campus ? (
            <li key={l.title}>
              <FooterCommittees title={l.title} campus={campus} />
            </li>
          ) : null
        ) : (
          <li key={l.title}>{l.url ? <Link href={l.url}>{l.title}</Link> : <span>{l.title}</span>}</li>
        ),
      )}
    </ul>
  );
}

function CampusCard({ c }: { c: FooterCampus }) {
  const city = c.id === "mumbai" ? "Mumbai" : "Bengaluru";
  return (
    <section className={styles.card} aria-labelledby={`footer-${c.id}`}>
      <div className={styles.cardHead}>
        <div>
          <p className={styles.eyebrow}>{c.label}</p>
          <h2 id={`footer-${c.id}`} className={styles.cardTitle}>
            {c.name}
          </h2>
        </div>
        <a className={styles.phone} href={`tel:${c.phone.replace(/\D/g, "")}`}>
          {c.phone}
        </a>
      </div>
      {/* Mumbai: programs and statutory side by side; Bengaluru: stacked (long names). */}
      <div className={`${styles.cardCols} ${c.id === "bengaluru" ? styles.cardColsStack : ""}`}>
        <div>
          <h3 className={styles.eyebrow}>Programs ({city})</h3>
          <LinkList links={c.programs} />
        </div>
        <div>
          <h3 className={styles.eyebrow}>Statutory ({city})</h3>
          <LinkList links={c.statutory} campus={city} />
        </div>
      </div>
      <address className={styles.address}>{c.address}</address>
    </section>
  );
}

/** Footer: intro bar, one card per campus, shared links, copyright + social. */
export default function FooterCampuses() {
  return (
    <footer className={`bg-light ${styles.footer}`}>
      <div className={styles.wrap}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <span className={styles.logo}>
              <Logo width={160} height={48} />
            </span>
            <p>Prin. L. N. Welingkar Institute of Management Development &amp; Research (WeSchool), progressive higher education across Mumbai &amp; Bengaluru.</p>
          </div>
          <div className={styles.actions}>
            <FooterSubscribe className={styles.subscribe} />
            <Link href="/enquire-now" className={styles.enquire}>
              Enquire Now
            </Link>
          </div>
        </div>

        <div className={styles.grid}>
          {FOOTER_CAMPUSES.map((c) => (
            <CampusCard key={c.id} c={c} />
          ))}
          <nav className={styles.side} aria-label="Footer">
            <h3 className={styles.eyebrow}>Quick Links</h3>
            <LinkList links={FOOTER_QUICK_LINKS} />
            <hr className={styles.rule} />
            <h3 className={styles.eyebrow}>General &amp; AICTE</h3>
            <LinkList links={FOOTER_GENERAL} />
          </nav>
        </div>

        <div className={styles.bottom}>
          <p suppressHydrationWarning>
            © Copyright {new Date().getFullYear()}. weschool. Prin. L. N. Welingkar Institute of Management Development &amp; Research.
          </p>
          <div className={styles.social}>
            {SOCIAL.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`WeSchool on ${label}`}>
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
