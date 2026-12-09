// All site copy lives here. scripts/build-pages.mjs turns it into the pages.
// Sources: the client's template export (_legacy-export/: name, city, values, brand colours and fonts) and the
// logo PDFs in LOGO/. The template's other copy is placeholder text from another firm and is NOT used.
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
  portrait: '', // e.g. '/images/akash-gupta.webp' once the client's photograph arrives
  // Contact details: still to come from the client. Empty values are hidden on the site.
  phone: '',
  email: '',
  address: '',
  whatsapp: '',
  linkedin: '',
};

export const values = [
  ['Integrity', 'Advice that is honest about risk, even when it is not what a client hoped to hear.'],
  ['Transparency', 'You know the plan, the next date and the cost. Nothing is kept vague to keep a matter running.'],
  ['Collaboration', 'You and your advocate work from the same brief, so advice, drafting and argument never pull apart.'],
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
  { image: 'books', label: 'D', title: 'The law library', place: 'Authorities, old and new', note: 'Transparency: the judgments a case rests on are shared and explained, never kept back.' },
  { image: 'sc-dome', label: 'E', title: 'The dome', place: 'Supreme Court of India', note: 'Collaboration: one brief, shared by the client and the advocate from the first meeting to the final order.' },
];

export const preamble =
  'WE, THE PEOPLE OF INDIA, having solemnly resolved to constitute India into a SOVEREIGN SOCIALIST SECULAR DEMOCRATIC REPUBLIC and to secure to all its citizens: JUSTICE, social, economic and political; LIBERTY of thought, expression, belief, faith and worship; EQUALITY of status and of opportunity; and to promote among them all FRATERNITY assuring the dignity of the individual and the unity and integrity of the Nation.';

export const steps = [
  ['Listen', 'A first conversation to understand what has happened, what you need and how soon you need it.'],
  ['Read', 'Every document is read in full. Dates, notices and limitation are checked before anything is promised.'],
  ['Advise', 'The options are set out plainly, side by side, with their risks, likely timelines and costs.'],
  ['Act', 'Notices, pleadings and filings are prepared with care, and you are told what happened after every hearing.'],
];

// Practice areas. To confirm with the client (README): the template listed none.
export const practice = [
  {
    slug: 'criminal-law',
    title: 'Criminal Law',
    image: 'justitia-close',
    short: 'Bail, trials, appeals and quashing, where liberty and reputation are at stake.',
    intro: [
      'A criminal case moves quickly at the start, and the first steps often decide the rest: whether liberty is protected, what goes on record and which remedies stay open. The chambers acts for the accused and for complainants, from the FIR to the final appeal.',
      'Each application is prepared against the record, and the client is told plainly where the case stands and what comes next.',
    ],
    covers: ['Regular bail and anticipatory bail', 'Quashing of FIRs and criminal proceedings', 'Criminal trials', 'Criminal appeals and revisions', 'Economic offences and fraud', 'Complaints and private prosecutions'],
    faqs: [
      ['What is the difference between regular bail and anticipatory bail?', 'Anticipatory bail is sought before arrest, by someone who expects to be arrested for a non-bailable offence; regular bail is sought after arrest. Both depend on the facts, the seriousness of the allegation and the conduct of the accused.'],
      ['Can an FIR be quashed?', 'In suitable cases, yes. The High Court can quash an FIR or criminal proceedings, for example where the allegations, even taken at face value, disclose no offence, or where the parties have settled a dispute that is essentially private.'],
    ],
  },
  {
    slug: 'civil-litigation',
    title: 'Civil Litigation',
    image: 'sc-portico',
    short: 'Suits, injunctions, appeals and execution, from the first legal notice to the decree.',
    intro: [
      'Civil disputes are won on preparation: the right remedy, filed in the right court, within time. The chambers takes a case from the legal notice and pleadings through evidence and arguments, and stays with it through appeal and execution.',
      'Limitation, jurisdiction and the strongest relief are settled first, because a civil case that starts on the wrong footing is hard to recover.',
    ],
    covers: ['Civil suits and recovery suits', 'Injunctions and declarations', 'Specific performance of contracts', 'Civil appeals and revisions', 'Execution of decrees', 'Legal notices and replies'],
    faqs: [
      ['How long do I have to file a civil suit?', 'The Limitation Act, 1963 sets a time limit for each kind of suit; for many money claims and contract disputes it is three years. Once that period has passed the claim may be barred, so limitation is the first thing checked.'],
      ['Do I need to send a legal notice before filing a suit?', 'It is often advisable, and in suits against the government it is mandatory under Section 80 of the Code of Civil Procedure. A well-drafted notice can also settle a dispute without litigation.'],
    ],
  },
  {
    slug: 'family-law',
    title: 'Family & Matrimonial',
    image: 'books-2',
    short: 'Divorce, custody and maintenance, handled with care, sensitivity and discretion.',
    intro: [
      'Family matters carry as much emotion as law. The chambers advises on divorce, judicial separation, child custody, maintenance and domestic violence, with confidentiality throughout.',
      'Where both sides are willing, mediation and settlement are explored first; where they are not, the case is pursued firmly in court.',
    ],
    covers: ['Mutual consent and contested divorce', 'Child custody and guardianship', 'Maintenance and alimony', 'Domestic violence', 'Judicial separation', 'Mediation and settlement'],
    faqs: [
      ['How long does a divorce by mutual consent take?', 'Under the Hindu Marriage Act, the second motion is ordinarily made at least six months after the first, but the court can waive this cooling-off period in suitable cases. Where the parties have settled everything, the process is comparatively quick.'],
      ['Can maintenance be claimed while the case is pending?', 'Yes. Interim maintenance can be sought while the case is pending, under the personal law that applies and under Section 144 of the Bharatiya Nagarik Suraksha Sanhita (formerly Section 125 of the Code of Criminal Procedure).'],
    ],
  },
  {
    slug: 'property-law',
    title: 'Property & Real Estate',
    image: 'sc-facade',
    short: 'Title checks, transactions and property disputes, from possession to partition.',
    intro: [
      'Property is often the largest thing a family or a business owns, and the disputes around it can last for years. The chambers advises on purchases, leases and title, and represents clients in suits for possession, partition and injunctions.',
      'Before money changes hands, the title is traced and the records checked; once a dispute arises, it is pursued with the documents in order.',
    ],
    covers: ['Title due diligence', 'Sale deeds, leases and agreements', 'Partition and possession suits', 'Property disputes and injunctions', 'Landlord and tenant matters', 'Real estate (RERA) complaints'],
    faqs: [
      ['What does title due diligence involve?', 'Tracing the chain of ownership through the title deeds and revenue records, checking for encumbrances, litigation and unpaid dues, and confirming that the seller has the right to sell.'],
      ['Does a lease need to be registered?', 'A lease of immovable property for more than one year must be registered under the Registration Act, 1908. An unregistered long lease can be difficult to rely on in court.'],
    ],
  },
  {
    slug: 'cheque-dishonour-recovery',
    title: 'Cheque Dishonour & Recovery',
    image: 'books',
    short: 'Section 138 complaints and defences, and recovery of money owed.',
    intro: [
      'A bounced cheque is both a recovery problem and, under Section 138 of the Negotiable Instruments Act, a possible criminal offence. The chambers acts for payees and for drawers, and for creditors pursuing recovery through summary suits and execution.',
      'The statute runs on strict dates, so the timeline is checked on the first day.',
    ],
    covers: ['Legal demand notices', 'Section 138 complaints', 'Defence of cheque dishonour cases', 'Summary suits for recovery', 'Recovery suits', 'Settlement and compounding'],
    faqs: [
      ['My cheque has bounced. How long do I have to act?', 'A legal demand notice must be sent within 30 days of learning of the dishonour. The drawer then has 15 days to pay, and the complaint must be filed within one month after that period ends.'],
      ['Is a cheque given only as security safe from Section 138?', 'Not necessarily. The Supreme Court has held that if a legally enforceable debt is due when the cheque is presented, its dishonour can attract Section 138, whatever label was attached to it when it was handed over.'],
    ],
  },
  {
    slug: 'corporate-commercial',
    title: 'Corporate & Commercial',
    image: 'sc-dome',
    short: 'Contracts, commercial disputes and arbitration, for founders and established businesses.',
    intro: [
      'Most commercial disputes begin as drafting problems. The chambers drafts and reviews the agreements a business runs on, and represents it when a contract is broken, in court or before an arbitral tribunal.',
      'Every agreement is tested for how it would hold up in a dispute before it is signed.',
    ],
    covers: ['Contracts and agreements', 'Shareholder and partnership disputes', 'Commercial suits', 'Arbitration and mediation', 'Enforcement and challenge of arbitral awards', 'Company law matters'],
    faqs: [
      ['When is arbitration better than going to court?', 'When the contract provides for it, or when the parties want a quicker, private decision by a specialist. Arbitral awards can be challenged only on narrow grounds, so the choice should be made deliberately.'],
      ['Should I sign a contract the other side has drafted?', 'Not before it has been reviewed. Standard-looking terms often carry unlimited indemnities, one-sided termination rights or an inconvenient forum for disputes. A review costs far less than the dispute it can prevent.'],
    ],
  },
  {
    slug: 'consumer-disputes',
    title: 'Consumer Disputes',
    image: 'justitia',
    short: 'Complaints for defective goods, deficient services and unfair trade practices.',
    intro: [
      'The Consumer Protection Act, 2019 gives buyers a faster forum against defective goods, deficient services and unfair trade practices, from builders and insurers to banks and hospitals. The chambers acts for complainants and for businesses answering complaints.',
      'A complaint is strongest when the paper trail is complete, so the chambers starts by assembling it.',
    ],
    covers: ['Consumer complaints', 'Builder and real estate delays', 'Insurance claim rejections', 'Banking and financial services', 'Medical negligence', 'Appeals before the State and National Commissions'],
    faqs: [
      ['Where do I file a consumer complaint?', 'It depends on the value of the goods or services paid for: the District Commission hears complaints up to ₹50 lakh, the State Commission from ₹50 lakh to ₹2 crore, and the National Commission above ₹2 crore.'],
      ['Is there a time limit?', 'A complaint must ordinarily be filed within two years of the date on which the cause of action arose, under Section 69 of the Act. The Commission can condone a delay if there is sufficient cause.'],
    ],
  },
  {
    slug: 'writs-constitutional',
    title: 'Writs & Constitutional Law',
    image: 'constitution',
    short: 'Writ petitions against the State and public authorities, to enforce rights.',
    intro: [
      'When a public authority acts unlawfully, arbitrarily or without hearing the person affected, the Constitution provides a direct remedy. The chambers drafts and argues writ petitions before the High Court and the Supreme Court.',
      'Writ jurisdiction is discretionary, so a petition is built to show, quickly and clearly, why the court should intervene.',
    ],
    covers: ['Writ petitions under Article 226', 'Petitions under Article 32', 'Service matters', 'Challenges to government action', 'Licensing and regulatory decisions', 'Special Leave Petitions'],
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
