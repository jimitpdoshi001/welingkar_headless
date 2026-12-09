/**
 * Centre of Excellence for Case Development (CECD), Bengaluru.
 * Copy and images from "CECD WebSite Content 3.12.2026.docx" (client supplied).
 * Rich lines are trusted static HTML (bold/italic only), sanitized again at render.
 */
const IMG = "/weresearch/cecd";

export type CecdPerson = { name: string; designation: string; image: string };
export type CecdTestimonial = { name: string; role: string; image: string; quote: string[] };

export const CECD = {
  title: "Centre of Excellence for Case Development",
  about:
    "The WeSchool Centre of Excellence for Case Development, established in June 2012, is dedicated to promoting the case method as a transformative approach to management education. The Centre documents India industry sector best practises as high-quality teaching cases, thus contributing to a valuable repository for national and international publications.",
  activitiesImage: `${IMG}/event-2025-jul.webp`,
  activitiesHeading: "Primary activities of CECD include:",
  activities: [
    "Mentor and support faculty members in developing high-quality teaching case studies and case-based learning resources.",
    "Organize Case Methodology and Case Writing Workshops to build capabilities in case teaching, research and publication.",
    "Collaborate with for-profit and non-profit organizations to develop original case studies based on real-world business and social impact initiatives, enriching the repository of India-focused cases.",
    "Partner with leading national and international publishers, academic institutions and professional bodies to facilitate the publication and dissemination of WeSchool-branded case studies.",
    "Undertake case consulting projects with organizations across industries to address contemporary business challenges through case-based inquiry and analysis.",
    "Promote the case method ecosystem by developing collaborations among academia, industry and practitioners, strengthening the use of case-based pedagogy and knowledge creation.",
    "Build a repository of impactful business and social sector cases that showcase Indian innovations, best practices and leadership journeys for a global audience.",
  ],
  team: [
    { name: "Prof. Dr. Madhavi Lokhande", designation: "Director, Bengaluru Campus", image: `${IMG}/madhavi-lokhande.webp` },
    { name: "Prof. Dr. Sonia Mehrotra", designation: "Dean - Center of Excellence for Case Development & Strategic Initiatives", image: `${IMG}/sonia-mehrotra.webp` },
    { name: "Ms. Deepali Goel", designation: "Research Associate - CECD", image: `${IMG}/deepali-goel.webp` },
  ] as CecdPerson[],
  collaborations: [
    { name: "ET Cases", image: `${IMG}/logo-etcases.webp` },
    { name: "North American Case Research Association", image: `${IMG}/logo-nacra.webp` },
    { name: "Association of Asia-Pacific Business Schools", image: `${IMG}/logo-aapbs.webp` },
    { name: "Administrative Sciences Association of Canada", image: `${IMG}/logo-asac.webp` },
    { name: "India Case Research Centre", image: `${IMG}/logo-icrc.webp` },
    { name: "All India Management Association", image: `${IMG}/logo-aima.webp` },
    { name: "Emerald Publishing", image: `${IMG}/logo-emerald.webp` },
  ],
  links: [
    {
      title: "CECD Publications",
      body: "CECD case studies are published and disseminated by different publishing houses including Harvard Business Impact, Richard Ivey, Emerald, ETCases, SAGE Business Collection and many more.",
      label: "View Publications",
      href: "https://l1nk.dev/b8h6ig8",
    },
    {
      title: "CECD Consulting Assignments Executed",
      body: "Case consulting projects executed with organizations across industries.",
      label: "View Here",
      href: "https://acesse.one/yh3p5qs",
    },
  ],
  achievements: [
    {
      year: "2026",
      items: [
        "<strong>Prof. Sridhar M.</strong>, WeSchool, Bengaluru, received the Case Method Teaching Scholarship_2026 from The Case Centre. He is one among the 10 recipients from the global applications submitted.",
        "<strong>Dr. Savitha GR's</strong> case study won the <strong>Gold Award</strong> at the <strong>Association of Indian Management Schools Annual Conference</strong>.",
        "<strong>Dr. Sonia Mehrotra's</strong> case study titled <strong>\"Blue Tokai Coffee Roasters: Riding the Third Wave\"</strong> won the first winner award at the <strong>William Davidson Institute University of Michigan</strong> Case Writing Competition in Sep 2026. Authors representing 24 countries participated. The 2nd and 3rd prizes were won by Sasin School, Thailand and Rice University, US respectively.",
        "<strong>Dr. Sonia Mehrotra</strong> was selected to be a <strong>panel member</strong> at the prestigious <strong>North American Case Research Association Conference 2026</strong>. The other panellists included Antionette, VP Case Centre, UK and Dr. Siliva, Dean Business School in Mexico.",
      ],
    },
    {
      year: "2025",
      items: [
        "<strong>Dr. Sonia Mehrotra's</strong> co-authored case study, <em>'Plaeto: The Multiplay Disruption in the Indian Athletic Footwear Market'</em>, was recognized with the <strong>Silver Award</strong> at the prestigious North American Case Research Association annual conference 2025, selected from <strong>152 global submissions</strong>.",
        "<strong>Dr. Savitha GR and Dr. Madhavi Lokhande's</strong> co-authored case study on leadership won the <strong>Gold Award</strong> at the <strong>Association of Indian Management Schools Annual Conference</strong>.",
        "<strong>Dr. Sonia Mehrotra's</strong> authored case study on Indigo Airlines won the <strong>Silver Award at the Association of Indian Management Schools Annual Conference</strong>.",
      ],
    },
    {
      year: "2014",
      items: [
        "Dr. Sonia Mehrotra's <strong>co-authored</strong> case studies 'SEWA: Ela Bhatt (A)' and 'SEWA: Ela Bhatt (B)' won the <strong>Best Case Study Award at the International European Foundation for Management Development (EFMD) case writing competition</strong> 2014.",
        "<strong>Dr. Sonia Mehrotra's</strong> co-authored case study titled 'Moser Baer &amp; OM&amp;T: Choosing a Strategic Partnership Mode' won the <strong>Best Case Study Award</strong> at the <strong>EFMD case writing competition 2014</strong>.",
        "<strong>Dr. Sonia Mehrotra's</strong> co-authored case studies titled 'Goli Vada Pav: The Fast Food of India (A) &amp; (B)' <strong>were best sellers at Ivey Business Publishing in 2014</strong>.",
      ],
    },
  ],
  students: {
    heading: "Student Focused Initiatives",
    body: "Student focused Ace The Case Challenge case study analysis competition series. The series was conducted between July 2025 and July 2026 in partnership with real-time industry organizations that visited the Bengaluru campus.",
    stat: { value: "10", label: "Industry organization partners visited" },
  },
  events: [
    { title: "National Case Method and Case Writing Workshop, 19-20 Nov. 2026", image: `${IMG}/event-2026-nov.webp` },
    { title: "National Case Methodology and Case Writing Workshop, 17-18 July 2025", image: `${IMG}/event-2025-jul.webp` },
    { title: "Capability Building Workshop on Case Writing at Bengaluru campus, 12-13 February 2019", image: `${IMG}/event-2019-feb.webp` },
    { title: "National Case Methodology and Case Writing Workshop, 20-21 July 2017", image: `${IMG}/event-2017-jul.webp` },
  ],
  testimonials: [
    {
      name: "Ankit Kedia",
      role: "Director, Manjushree Technopack Limited",
      image: `${IMG}/testimonial-ankit-kedia.webp`,
      quote: [
        "We are delighted and humbled at the same time to be considered to be a part of this management case study. It gives us a lot of confidence in our capabilities as well as the achievements of the organization. Richard Ivey Publishing has been at the forefront of presenting the academia with best-in-class management case studies and we are extremely proud to be part of this story.",
        "The interaction with the faculty member Ms. Sonia Mehrotra in this case has been nothing short of a wonderful experience. She was very patient and layered our thoughts aptly into the case study. She has a smiling face which made the overall interaction informal and easy to understand.",
      ],
    },
    {
      name: "Bengt Köping Olsson",
      role: "Ph.D. in Innovation & Design, Mälardalen University, Eskilstuna (email testimonial)",
      image: `${IMG}/testimonial-bengt-olsson.webp`,
      quote: [
        "Thursday, November 9, Professor Dr. Sonia Mehrotra conducted an excellent guest lecture on case methodology within the course Innovation and Creativity Management at Mälardalen University in Eskilstuna, Sweden. This course is read by our second-year students in the Master's program of Innovation & Design with the purpose of preparing for master thesis work. During the lecture, students were requested to conduct group discussion exercises and present their answers and reflections on Professor Mehrotra's questions, which the students also received comments on from Professor Mehrotra in real time. On Thursday, January 4, the assignment will be examined which Professor Mehrotra has contributed to through her lecture and distributed material. We are looking forward to her participation in this occasion as well.",
        "Professor Dr. Mehrotra has had several planning meetings and test runs of technology with us during October/November, where we exchanged thoughts on case methodology and discussed conditions for the lecture. An important dimension in this collaboration is the use of information technology in an educationally efficient manner with a high degree of interaction. This is, in addition to software for presentation and chat functionality, also including microphones, multiple video cameras and monitors.",
        "We are very grateful for Professor Mehrotra's contribution in this course at advanced level and look forward to continue this collaboration and develop various forms of teaching and learning at a distance.",
      ],
    },
  ] as CecdTestimonial[],
};
