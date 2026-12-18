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
  name: string;
  phone: string;
  address: string;
  programs: FooterItem[];
  statutory: FooterItem[];
};

export const FOOTER_CAMPUSES: FooterCampus[] = [
  {
    id: "mumbai",
    name: "Mumbai Campus",
    phone: "022-24198300",
    address: "Lakhamsi Napoo Road, Near Matunga (Central Rly.), Mumbai – 400 019",
    programs: items([
      ["Full-time Programs", "/programs/full-time-program-in-mumbai"],
      ["Executive", "/programs/executive-program-in-mumbai"],
      ["PhD Program in Management Studies", "/programs/phd-program-in-mumbai/management-studies"],
      ["PGDM Hybrid Program", "/programs/pgdm-hybrid"],
    ]),
    statutory: items([
      ["Accreditation", "/accreditation/mumbai"],
      ["Grievance Redressal", "/grievance"],
      ["Compliance Committees", COMMITTEES_URL],
    ]),
  },
  {
    id: "bengaluru",
    name: "Bengaluru Campus",
    phone: "080-42678300",
    address: "102/103, Electronic City Phase 1, Hosur Road, Bengaluru – 560 100",
    programs: items([
      ["Full-time Programs", "/programs/full-time-program-in-bengaluru"],
      ["Executive", "/programs/mdp/bengaluru"],
    ]),
    statutory: items([
      ["Accreditation", "/accreditation/bengaluru"],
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
  ["Mandatory Disclosure", "/mandatory-disclosures"],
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
