// All site copy lives here. scripts/build-pages.mjs turns it into the pages.
// Sources: CONTENT/inex-akash-gupta-v4.json (INEX research export; only its verified blocks are used: practice
// areas, education, High Court matters and procedure, values, LinkedIn), the client's template export
// (_legacy-export/: name, city, tagline, brand colours and fonts) and the logo PDFs in LOGO/.
// The template's other copy is placeholder text from another firm and is NOT used.
// Anything the client still has to confirm is listed in README.md under "Open items".

export const site = {
  name: 'Akash Gupta',
  firm: 'Law Chambers of Akash Gupta',
  role: 'Advocate',
  city: 'New Delhi',
  url: 'https://akash-gupta.vercel.app',
  tagline: 'Championing your cause, shaping the future.',
  sub: 'Modern legal solutions, with clear guidance at every step.',
  logo: 'ag3', // which of the three logo directions the site uses: ag1, ag2 or ag3 (see src/marks.js)
  // The client's photographs (PHOTOS/CLIENT PHOTO, graded by scripts/photos.py).
  portrait: '/images/ag-portrait.webp',
  portraitAlt: '/images/ag-desk.webp',
  // Contact details: still to come from the client. Empty values are hidden on the site.
  phone: '',
  email: '',
  address: '',
  whatsapp: '',
  linkedin: 'https://www.linkedin.com/in/akash-gupta-7b05221ab',
  education: ['Bachelor of Laws (LLB)', 'Campus Law Centre, Faculty of Law, University of Delhi', '2019–2022'],
};

// The advocate's values (INEX, verified).
export const values = [
  ['Clarity', 'Advice in plain language: what the law says, what it means for you and what happens next.'],
  ['Innovation', 'Fresh thinking about remedies and procedure, so that no route to a result is overlooked.'],
  ['Responsiveness', 'Calls returned and questions answered promptly, with an update after every hearing.'],
  ['Integrity', 'Advice that is honest about risk, even when it is not what a client hoped to hear.'],
  ['Independence', 'Judgment that answers only to the client’s interest and the law.'],
];

// Statutes the practice works with every day (INEX). Names only, shown in the moving band.
export const statutes = [
  'Arbitration and Conciliation Act, 1996', 'Negotiable Instruments Act, 1881', 'Code of Civil Procedure, 1908', 'Limitation Act, 1963',
  'Indian Contract Act, 1872', 'Specific Relief Act, 1963', 'Companies Act, 2013', 'Bharatiya Nyaya Sanhita, 2023',
  'Bharatiya Nagarik Suraksha Sanhita, 2023', 'Bharatiya Sakshya Adhiniyam, 2023', 'Constitution of India',
];

// Matters before the High Court (INEX, verified) and how each one moves.
export const hcMatters = [
  ['Arbitration petitions', 'Disputes under the Arbitration and Conciliation Act, 1996, where arbitration agreements and awards come before the High Court: appointments, interim relief and challenges to awards.'],
  ['Criminal petitions', 'Quashing and miscellaneous petitions, often arising from the Negotiable Instruments Act and the Bharatiya Nyaya Sanhita, 2023.'],
  ['Civil petitions', 'Miscellaneous civil petitions under the Code of Civil Procedure and the Limitation Act, where a dispute needs the High Court’s intervention beyond the trial court.'],
  ['Company and insolvency', 'Company and insolvency petitions under the Companies Act, 2013: corporate governance, insolvency resolution and related commercial disputes.'],
];
export const hcSteps = [
  ['Filing', 'The petition is drafted, filed and registered, with every annexure and date in order.'],
  ['Notice', 'Notice issues to the other side, or to the complainant in a criminal petition.'],
  ['Pleadings', 'Replies, rejoinders and, where the State is a party, status reports are exchanged.'],
  ['Arguments', 'The matter is argued before the bench, on short written notes prepared for each date.'],
  ['Orders', 'Interim directions, appointments, quashing or final judgment, followed through to compliance.'],
];

// To confirm with the client (README): the forums the chambers appears before.
export const forums = [
  ['Supreme Court of India', 'Special Leave Petitions, appeals and writ petitions before the apex court.'],
  ['High Court', 'Writ petitions, appeals, Bail and quashing, civil and commercial matters.'],
  ['District Courts', 'Civil suits, criminal trials, cheque dishonour complaints and family matters.'],
];

// The home gallery: each library photograph is shown as an exhibit with a short note.
export const exhibits = [
  { image: 'sc-facade', label: 'A', title: 'The Supreme Court of India', place: 'New Delhi', note: 'Where the law of the land is finally settled. Its precedents shape every argument the chambers makes, in every court.' },
  { image: 'justitia', label: 'B', title: 'Justitia', place: 'Bern', note: 'Blindfolded so that the scales decide, not the face. Integrity means advice that is honest about risk.' },
  { image: 'constitution', label: 'C', title: 'The Constitution of India', place: 'The first page, 1950', note: 'Illuminated by Beohar Rammanohar Sinha. Every right a client asserts begins on these pages.' },
  { image: 'books', label: 'D', title: 'The law library', place: 'Authorities, old and new', note: 'Clarity: the judgments a case rests on are read closely, then shared and explained in plain language.' },
  { image: 'sc-dome', label: 'E', title: 'The dome', place: 'Supreme Court of India', note: 'Independence: judgment that answers only to the client’s interest and the law, from the first meeting to the final order.' },
];

export const preamble =
  'WE, THE PEOPLE OF INDIA, having solemnly resolved to constitute India into a SOVEREIGN SOCIALIST SECULAR DEMOCRATIC REPUBLIC and to secure to all its citizens: JUSTICE, social, economic and political; LIBERTY of thought, expression, belief, faith and worship; EQUALITY of status and of opportunity; and to promote among them all FRATERNITY assuring the dignity of the individual and the unity and integrity of the Nation.';

export const steps = [
  ['Listen', 'A first conversation to understand what has happened, what you need and how soon you need it.'],
  ['Read', 'Every document is read in full. Dates, notices and limitation are checked before anything is promised.'],
  ['Advise', 'The options are set out plainly, side by side, with their risks, likely timelines and costs.'],
  ['Act', 'Notices, pleadings and filings are prepared with care, and you are told what happened after every hearing.'],
];

// Practice areas (INEX, verified list; descriptions reworded from the research export).
export const practice = [
  {
    slug: 'arbitration',
    title: 'Arbitration & ADR',
    image: 'sc-dome',
    tagline: 'Petitions. Appeals. High Court matters.',
    short: 'Arbitration petitions, appeals and challenges to awards under the Arbitration and Conciliation Act, 1996.',
    intro: [
      'Arbitration is meant to be faster than a suit, but it still turns on the courts at key moments: to appoint a tribunal, to grant interim protection, and to enforce or set aside an award. Akash Gupta represents parties in arbitration petitions, appeals and miscellaneous petitions before the District Courts and the High Court.',
      'Every step runs on statutory timelines, so the chambers checks the agreement, the notice and the limitation from the first day.',
    ],
    covers: ['Appointment of arbitrators', 'Interim relief in aid of arbitration', 'Challenges to arbitral awards', 'Enforcement of awards', 'Arbitration appeals', 'Mediation and settlement'],
    faqs: [
      ['Can a court appoint an arbitrator?', 'Yes. If the parties cannot agree on an arbitrator under the procedure in their agreement, either party can apply to the High Court (or, in an international commercial arbitration, the Supreme Court) under Section 11 of the Arbitration and Conciliation Act, 1996.'],
      ['When is arbitration better than going to court?', 'When the contract provides for it, or when the parties want a quicker, private decision by a specialist. Arbitral awards can be challenged only on narrow grounds, so the choice should be made deliberately.'],
    ],
  },
  {
    slug: 'cheque-bounce',
    title: 'Cheque Bounce',
    image: 'books',
    tagline: 'Criminal complaints. Appeals. Enforcement.',
    short: 'Complaints, defences and appeals under Section 138 of the Negotiable Instruments Act, 1881.',
    intro: [
      'A dishonoured cheque is both a recovery problem and, under Section 138 of the Negotiable Instruments Act, a possible criminal offence. Akash Gupta represents payees and drawers in complaint cases before the Magistrates’ courts and in appeals before the Sessions Courts, with related petitions in the High Court.',
      'The statute runs on strict dates, so the timeline is checked on the first day, and settlement is considered at every stage.',
    ],
    covers: ['Legal demand notices', 'Section 138 complaints', 'Defence of cheque bounce cases', 'Appeals and revisions', 'Quashing petitions in the High Court', 'Settlement and compounding'],
    faqs: [
      ['My cheque has bounced. How long do I have to act?', 'A legal demand notice must be sent within 30 days of learning of the dishonour. The drawer then has 15 days to pay, and the complaint must be filed within one month after that period ends.'],
      ['Is a cheque given only as security safe from Section 138?', 'Not necessarily. The Supreme Court has held that if a legally enforceable debt is due when the cheque is presented, its dishonour can attract Section 138, whatever label was attached to it when it was handed over.'],
    ],
  },
  {
    slug: 'civil-litigation',
    title: 'Civil Litigation',
    image: 'sc-portico',
    tagline: 'Appeals. Original applications. Recovery.',
    short: 'Civil suits, recovery, first appeals and civil petitions, from the trial court to the High Court.',
    intro: [
      'Civil disputes are won on preparation: the right remedy, filed in the right court, within time. Akash Gupta handles civil suits and execution for commercial recovery, first appeals, original applications and miscellaneous civil petitions, under the Code of Civil Procedure, the Limitation Act and the Indian Contract Act.',
      'Limitation, jurisdiction and the strongest relief are settled first, because a civil case that starts on the wrong footing is hard to recover.',
    ],
    covers: ['Civil suits and recovery suits', 'Execution of decrees', 'First appeals', 'Original applications', 'Civil petitions in the High Court', 'Legal notices and replies'],
    faqs: [
      ['How long do I have to file a civil suit?', 'The Limitation Act, 1963 sets a time limit for each kind of suit; for many money claims and contract disputes it is three years. Once that period has passed the claim may be barred, so limitation is the first thing checked.'],
      ['Do I need to send a legal notice before filing a suit?', 'It is often advisable, and in suits against the government it is mandatory under Section 80 of the Code of Civil Procedure. A well-drafted notice can also settle a dispute without litigation.'],
    ],
  },
  {
    slug: 'corporate-commercial',
    title: 'Corporate & Commercial',
    image: 'books-2',
    tagline: 'Recovery. Contracts. Company and insolvency.',
    short: 'Commercial recovery, contract enforcement, and company and insolvency matters.',
    intro: [
      'Businesses come to court to enforce what they were promised. Akash Gupta represents clients in commercial recovery, in enforcing contractual and corporate obligations under the Indian Contract Act, the Specific Relief Act and the Companies Act, and in company and insolvency petitions before the High Court.',
      'Every claim is built on its documents, so the contract, the correspondence and the accounts are assembled before anything is filed.',
    ],
    covers: ['Commercial recovery', 'Enforcement of contracts', 'Specific performance', 'Company petitions', 'Insolvency matters', 'Contract review and drafting'],
    faqs: [
      ['Can I recover money owed without a full trial?', 'Often, yes. Where a claim rests on a written contract or a negotiable instrument for a fixed sum, a summary suit under Order XXXVII of the Code of Civil Procedure lets the court decide quickly unless the defendant shows a real defence.'],
      ['Should I sign a contract the other side has drafted?', 'Not before it has been reviewed. Standard-looking terms often carry unlimited indemnities, one-sided termination rights or an inconvenient forum for disputes. A review costs far less than the dispute it can prevent.'],
    ],
  },
  {
    slug: 'criminal-law',
    title: 'Criminal Law',
    image: 'justitia-close',
    tagline: 'Complaints. Bail applications. Petitions.',
    short: 'Bail, complaint cases and criminal petitions, including quashing, before the trial courts and the High Court.',
    intro: [
      'A criminal case moves quickly at the start, and the first steps often decide the rest: whether liberty is protected, what goes on record and which remedies stay open. Akash Gupta appears in complaint cases, bail applications and miscellaneous applications, and in quashing and other criminal petitions before the High Court.',
      'The practice works with the new criminal codes, the Bharatiya Nyaya Sanhita, the Bharatiya Nagarik Suraksha Sanhita and the Bharatiya Sakshya Adhiniyam, as well as the earlier law for older cases.',
    ],
    covers: ['Regular bail and anticipatory bail', 'Criminal complaint cases', 'Quashing petitions', 'Criminal miscellaneous applications', 'Criminal appeals and revisions', 'Defence at trial'],
    faqs: [
      ['What is the difference between regular bail and anticipatory bail?', 'Anticipatory bail is sought before arrest, by someone who expects to be arrested for a non-bailable offence; regular bail is sought after arrest. Both depend on the facts, the seriousness of the allegation and the conduct of the accused.'],
      ['Can an FIR be quashed?', 'In suitable cases, yes. The High Court can quash an FIR or criminal proceedings, for example where the allegations, even taken at face value, disclose no offence, or where the parties have settled a dispute that is essentially private.'],
    ],
  },
  {
    slug: 'writs-constitutional',
    title: 'Writ & Constitutional',
    image: 'constitution',
    tagline: 'Writ petitions. Constitutional challenges.',
    short: 'Writ petitions before the High Court on fundamental rights and administrative action.',
    intro: [
      'When a public authority acts unlawfully, arbitrarily or without hearing the person affected, the Constitution provides a direct remedy. Akash Gupta appears in writ petitions before the High Court that engage fundamental rights and administrative law.',
      'Writ jurisdiction is discretionary, so a petition is built to show, quickly and clearly, why the court should intervene.',
    ],
    covers: ['Writ petitions under Article 226', 'Fundamental rights', 'Challenges to government action', 'Administrative and regulatory decisions', 'Service matters', 'Special Leave Petitions'],
    faqs: [
      ['What is a writ petition?', 'A petition to the High Court under Article 226, or to the Supreme Court under Article 32, asking the court to enforce fundamental rights or, in the High Court, other legal rights, usually against the State or a public authority.'],
      ['Is there a time limit for a writ petition?', 'No fixed limitation period applies, but the court expects you to act without unreasonable delay. A petition filed late can be refused on the ground of delay and laches.'],
    ],
  },
];

export const faqs = [
  ['Is a first conversation confidential?', 'Yes. What you share stays within the chambers, whether or not you go on to instruct the advocate.'],
  ['What should I bring to a first meeting?', 'Every document connected with the matter: notices, agreements, complaints or FIRs, court orders and correspondence, with a short note of the important dates.'],
  ['How soon should I speak to an advocate?', 'As soon as you receive a notice, summons or order, or learn of a dispute. Many remedies are subject to strict time limits, and early advice keeps more options open.'],
  ['Which courts does the chambers appear before?', 'The District Courts, the High Court and the Supreme Court of India, as each matter requires.'],
];

export const disclaimer = [
  'The Bar Council of India does not permit advocates to solicit work or advertise. By clicking “I agree” you acknowledge that:',
  'there has been no advertisement, personal communication, solicitation, invitation or inducement of any sort from us or any of our members to solicit work through this website;',
  'you wish to learn more about us for your own information and use;',
  'any information you obtain or download from this website is at your own volition, and its transmission, receipt or use does not create an advocate–client relationship;',
  'the information on this website is not legal advice. We are not responsible for any consequence of action taken on the basis of it, and you should seek independent legal advice on any legal issue.',
];

// Photographs from Wikimedia Commons, credited in the footer of every page (see scripts/commons-credits.json).
// Each is cropped and toned for the site (scripts/photos.py); adaptations of CC BY-SA photos share their licence.
export const credits = [
  ['Supreme Court of India, facade', 'Legaleagle86', 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India_-_200705.jpg', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['Supreme Court of India, dome', 'Pinakpani', 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India,_inside_buildings_02.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Supreme Court of India, portico', 'Pinakpani', 'https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India,_inside_buildings_04.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Justitia, Gerechtigkeitsbrunnen, Bern', 'JoachimKohler-HB', 'https://commons.wikimedia.org/wiki/File:Justitia,_Gerechtigkeitsbrunnen_in_Bern.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Justitia, detail', 'Geri340', 'https://commons.wikimedia.org/wiki/File:Justitia_Statue_01.jpg', 'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['The Constitution of India, first page', 'Beohar Rammanohar Sinha', 'https://commons.wikimedia.org/wiki/File:Constitution_of_India.jpg', 'Public domain', ''],
  ['Law library shelves', 'Dominic', 'https://commons.wikimedia.org/wiki/File:Indiana_Supreme_Court_Law_Library_rare_books_shelf.jpg', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  ['Law books on a shelf', 'David Whelan', 'https://commons.wikimedia.org/wiki/File:Canadian_law_books_on_shelf_(31089552820).jpg', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
];
