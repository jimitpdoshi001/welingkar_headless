import type { AlumniDirector } from "@/lib/alumni/alumni-data";

/**
 * About Us: trustee message cards (client document "Trustee Quotes for the Website", 04.12.26).
 * Built-in until Drupal has fields for them. `image` is filled from the Managing Council
 * photo in Drupal (matched by surname) when the page renders.
 */
export type TrusteeMessage = Omit<AlumniDirector, "image"> & { surname: string; /** Local photo, used instead of the Drupal council photo. */ image?: string };

export const TRUSTEE_MESSAGES: TrusteeMessage[] = [
  {
    surname: "agrawal",
    name: "Shri. Radhesham Agrawal",
    role: "Vice Chairman, Managing Council SPM",
    heading: "Professional excellence founded on values and responsibility.",
    paragraphs: [
      "The mantra for success is simple, hard work and prayers results in success. This belief reflects the importance of dedication, perseverance and strong values in shaping meaningful achievements.",
      "The true purpose of education extends beyond successful careers; it lies in developing individuals with the judgement, integrity and confidence to make responsible decisions. In an interconnected world, businesses and societies need professionals who combine knowledge with sound judgement, entrepreneurial thinking and ethical responsibility.",
      "At WeSchool, we strive to deliver management education that builds strong business foundations, encourages independent thinking and connects learning with real-world application. Our endeavour is to nurture responsible leaders who create sustainable value, contribute to economic progress and uphold the highest standards of professional and personal integrity.",
    ],
  },
  {
    surname: "nayak",
    name: "Shri. Vivek Nayak",
    role: "Member – Managing Council SPM",
    org: "Member – CDC WeSchool",
    heading: "Developing Global Citizens and Leaders Beyond the Classroom",
    paragraphs: [
      "Every student brings unique aspirations and potential. Education must provide the environment to discover, nurture and realise these possibilities. At a management institution, learning extends beyond classrooms through industry interactions, alumni engagement, collaborative projects and exposure to diverse perspectives.",
      "At WeSchool, we encourage students to take initiative, explore opportunities and learn through experiences to become confident, empathetic and responsible professionals and members of society. To navigate today’s complex and volatile business landscape, our curriculum anchors management education in human-centered design thinking, continuous innovation, and high-impact teamwork—cultivating the agile leaders of tomorrow.",
    ],
  },
  {
    surname: "dasari",
    image: "/about/trustee-navin-dasari.webp", // client-supplied photo (the Drupal one is 200px)
    name: "Shri. Naveen Naidu",
    role: "Member – Managing Council SPM",
    org: "Member – CDC WeSchool",
    heading: "Preparing for a world of continuous change",
    paragraphs: [
      "The rapidly evolving business landscape, technological advancements and changing industry expectations are redefining the capabilities required of tomorrow's professionals. Educational institutions must continually anticipate these changes and create learning environments that prepare students to respond with confidence, competence and agility.",
      "Our focus is on supporting progressive educational initiatives, contemporary learning practices and meaningful industry engagement that bridge the gap between academic knowledge and professional realities. Encouraging adaptability, technological awareness, problem-solving and a mindset of continuous learning is essential for future readiness. We believe that an institution's strength lies in its ability to evolve with changing times while remaining rooted in its core values, thereby preparing individuals to lead transformation and create sustainable value.",
    ],
  },
];

/** Shown in the desks and trustee cards, so left out of the Managing Council grid (client request). */
export const COUNCIL_HIDDEN_SURNAMES = ["kalkar", "agrawal", "joshi", "nayak", "dasari"];

/** Last word of a name, lower-case letters only ("Shri. Vivek Nayak" -> "nayak"). */
export const surnameOf = (name: string) => (name.trim().split(/\s+/).pop() ?? "").toLowerCase().replace(/[^a-z]/g, "");
