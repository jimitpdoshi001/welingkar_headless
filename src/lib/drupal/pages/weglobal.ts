import { WEGLOBAL, WEGLOBAL_PENDING, type WeGlobalData, type WgCampusSections, type WgCard } from "@/lib/weglobal/weglobal-data";
import { getNodeReader, or, type NodeReader } from "../node-page";

const NID = 5775;
/** Bengaluru WeGlobal node (same bundle). Set the nid once it is created in Drupal; null hides its content. */
const BENGALURU_NID: number | null = 5961;

const INCLUDE = [
  "field_desktop_image",
  "field_international_alliances_at",
  "field_international_engage_data.field_image",
  "field_international_learning_dat.field_image",
];

const cards = (r: NodeReader, field: string, fallback: WgCard[]): WgCard[] => {
  const items = r.refs(r.node, field).map((p, i) => ({
    id: p.id,
    image: r.image(p, "field_image") || fallback[i]?.image || "",
    title: r.text(p, "field_main_title"),
    text: r.paras(p, "field_description").join(" "),
  }));
  return items.length ? items : fallback;
};

// The three campus-tabbed sections, read from one weglobal node.
const HIDDEN_CONTACTS = new Set(["shobha rajkarne"]);

/** `fb` is the fallback per campus: Mumbai built-in data, or the Bengaluru placeholder. */
function campusSections(r: NodeReader, fb: WgCampusSections = WEGLOBAL): WgCampusSections {
  const n = r.node;
  const contacts = r.refs(n, "field_international_alliances_at").map((p) => ({
    id: p.id,
    name: r.text(p, "field_main_title"),
    contact: r.text(p, "field_contact_details"),
    email: r.text(p, "field_email_address"),
  }))
    // Contacts hidden on request even if still present in Drupal.
    .filter((c) => !HIDDEN_CONTACTS.has(c.name.trim().toLowerCase()));

  return {
    alliances: {
      heading: or(r.text(n, "field_international_weschool_tit"), fb.alliances.heading),
      paragraphs: or(r.paras(n, "field_international_weschool_des"), fb.alliances.paragraphs),
      contacts: contacts.length ? contacts : fb.alliances.contacts,
    },
    engagements: {
      heading: or(r.text(n, "field_international_engage_title"), fb.engagements.heading),
      body: or(r.paras(n, "field_international_engage_descr").join("\n\n"), fb.engagements.body),
      items: cards(r, "field_international_engage_data", fb.engagements.items),
    },
    learning: {
      heading: or(r.text(n, "field_international_learning_tit"), fb.learning.heading),
      body: or(r.paras(n, "field_international_learning_des").join("\n\n"), fb.learning.body),
      items: cards(r, "field_international_learning_dat", fb.learning.items),
    },
  };
}

/** /weglobal from Drupal node 5775 (Mumbai) + optional Bengaluru node. The partner map stays built-in. */
export async function getWeGlobal(): Promise<WeGlobalData> {
  const [r, rb] = await Promise.all([
    getNodeReader("weglobal", NID, INCLUDE),
    BENGALURU_NID ? getNodeReader("weglobal", BENGALURU_NID, INCLUDE) : null,
  ]);
  if (!r) return WEGLOBAL;
  const n = r.node;

  return {
    ...campusSections(r),
    bengaluru: rb ? campusSections(rb, WEGLOBAL_PENDING) : null,
    hero: {
      image: or(r.image(n, "field_desktop_image"), WEGLOBAL.hero.image),
      intro: or(r.paras(n, "field_bottom_description").join(" "), WEGLOBAL.hero.intro),
    },
    partners: { ...WEGLOBAL.partners, heading: or(r.text(n, "field_partner_universities_title"), WEGLOBAL.partners.heading) },
    buddy: {
      heading: or(r.text(n, "field_student_buddy_title"), WEGLOBAL.buddy.heading),
      body: or(r.paras(n, "field_student_buddy_description").join(" "), WEGLOBAL.buddy.body),
    },
  };
}
