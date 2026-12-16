/**
 * Footer layout from the approved sheet (Footer_Page.xlsx). Replaces the Drupal
 * footer menu; the old version is kept as `FooterLegacy`. An empty url means
 * no page exists yet: the item shows as plain text until a page is added.
 */
type Item = [title: string, url: string];

/** Marker url: the footer renders this item as the campus-tabbed committees dropdown. */
export const COMMITTEES_URL = "#compliance-committees";

export type FooterItem = { title: string; url: string };
const items = (list: Item[]): FooterItem[] => list.map(([title, url]) => ({ title, url }));

/** One card per campus: programs, statutory links (committees dropdown via COMMITTEES_URL). */
export type FooterCampus = {
  id: "mumbai" | "bengaluru";
  label: string;
  name: string;
  phone: string;
  address: string;
  programs: FooterItem[];
  statutory: FooterItem[];
};

export const FOOTER_CAMPUSES: FooterCampus[] = [
  {
    id: "mumbai",
    label: "Campus 01",
    name: "Mumbai Campus",
    phone: "022-24198300",
    address: "Lakhamsi Napoo Road, Near Matunga (Central Rly.), Mumbai – 400 019",
    programs: items([
      ["Full Time (PGDM)", "/programs/full-time-program-in-mumbai"],
      ["Executive (MDP)", "/programs/mdp"],
      ["MMS", "/programs/full-time-program-in-mumbai/masters-in-management-studies"],
      ["PGP in EFMB", "/programs/executive-program-in-mumbai/entrepreneurship-management"],
      ["PGP in Media & Entertainment", "/programs/executive-program-in-mumbai/media-and-entertainment-management"],
      ["11M PGP & 6M Certificate", "/programs/11-month-pg-6-month-certificate-programs"],
      ["PGDM Hybrid Program", "/programs/pgdm-hybrid"],
      ["PGP Foreign Trade Mgmt.", "/programs/foreign-trade-management"],
    ]),
    statutory: items([
      ["Accreditations – Mumbai", "/accreditation/mumbai"],
      ["Mandatory Disclosure", "/mandatory-disclosures"],
      ["Grievance Redressal", "/grievance"],
      ["Compliance Committees", COMMITTEES_URL],
    ]),
  },
  {
    id: "bengaluru",
    label: "Campus 02",
    name: "Bengaluru Campus",
    phone: "080-42678300",
    address: "102/103, Electronic City Phase 1, Hosur Road, Bengaluru – 560 100",
    programs: items([
      ["PGDM (Full Time)", "/programs/full-time-program-in-bengaluru/pgdm"],
      ["PGDM E-Business", "/programs/full-time-program-in-bengaluru/pgdm-e-business"],
      ["PGDM Business Design & Innovation", "/programs/full-time-program-in-bengaluru/pgdm-business-design-and-innovation"],
      ["PGDM Research & Business Analytics", "/programs/full-time-program-in-bengaluru/pgdm-research-and-business-analytics"],
      ["Executive (MDP)", "/programs/mdp/bengaluru"],
    ]),
    statutory: items([
      ["Accreditations – Bengaluru", "/accreditation/bengaluru"],
      ["Mandatory Disclosure", "/mandatory-disclosures"],
      ["Grievance Redressal", "/grievance"],
      // Shows once Bengaluru committee PDFs are added (statutory-data.ts).
      ["Compliance Committees", COMMITTEES_URL],
    ]),
  },
];

export const FOOTER_QUICK_LINKS: FooterItem[] = items([
  ["Who we are", "/who-we-are"],
  ["Mumbai Campus", "/campus-mumbai"],
  ["Bengaluru Campus", "/campus-bengaluru"],
  ["Careers", "/careers"],
  ["Alumni", "/alumni"],
  ["Testimonials", "/testimonial"],
  ["Blogs", "/blogs"],
  ["Contact Us", "/contact-us"],
]);

export const FOOTER_GENERAL: FooterItem[] = items([
  ["Feedback Facility for Students and Faculty Available on the AICTE Web Portal", ""],
  ["Privacy Policy", "/privacy-policy"],
  ["Site Map", "/site-map"],
]);
