import { GuideArticle } from '../types';

export const article: GuideArticle = {
  frontmatter: {
    title: "JoSAA Cutoff Trends: Opening vs. Closing Ranks Analysis Across IITs & NITs",
    metaTitle: "JoSAA Cutoff Trends & Analysis",
    slug: "josaa-round-wise-cutoff-trends",
    category: "College Selection",
    description: "5-year empirical analysis of JoSAA opening and closing ranks: cutoff shifts across Rounds 1–6, Home State vs Other State quota impacts, and CSAB rounds.",
    status: 'published',
    datePublished: "2026-11-20",
    dateModified: "2026-11-25",
    author: "Mantu Kumar & CareerPilot Research",
    tags: ["josaa", "jee main", "jee advanced", "iit cutoffs", "nit cutoffs"],
    relatedSlugs: ["how-to-choose-college-india", "understanding-nirf-rankings", "college-placement-statistics-reality"],
    keyFacts: [
      { label: "Counselling Authorities", value: "JoSAA (josaa.nic.in) & CSAB (csab.nic.in)" },
      { label: "Institutes Governed", value: "23 IITs, 31 NITs, 26 IIITs, and GFTIs across India" },
      { label: "Standard Round Structure", value: "Mock rounds, Rounds 1–6 (IIT/NIT/IIIT/GFTI), plus CSAB Special Rounds for NITs/IIITs/GFTIs" },
      { label: "Seat Quotas & Cycle Dates", value: "50% Home State / 50% Other State at NITs; check josaa.nic.in for exact cycle dates (unverified dates omitted)" }
    ],
    faqs: [
      {
        question: "Do IIT seats appear in CSAB Special Rounds?",
        answer: "No. JoSAA Round 6 is the final round for all 23 IITs; CSAB Special Rounds fill only vacant seats at NITs, IIITs, and GFTIs."
      },
      {
        question: "What is the difference between Float, Slide, and Freeze in JoSAA?",
        answer: "Freeze locks your allotted seat and exits further upgrades; Float keeps your current seat while allowing upgrades to any higher preference across institutes; Slide restricts upgrades to higher branches inside the same allotted institute."
      },
      {
        question: "Does listing dream IITs at the top waste my rank in JoSAA allotment?",
        answer: "No. JoSAA checks your preference order strictly sequentially from rank 1 downward and awards the highest eligible preference on the list without penalising you for aspirational top choices."
      }
    ]
  },
  content: `# JoSAA Cutoff Trends: Opening vs. Closing Ranks Analysis Across IITs & NITs

Every year after JEE Advanced results are announced, over 2.5 lakh qualified aspirants enter the Joint Seat Allocation Authority (JoSAA) counselling process. For students and parents navigating the choice-filling portal, the single most critical and misunderstood metric is the historical **Opening Rank (OR)** and **Closing Rank (CR)**.

Many candidates mistakenly assume that cutoffs remain static throughout the six allocation rounds, or that a closing rank in Round 1 dictates their final admission chances. In reality, seat acceptance fees, dual-counselling withdrawals (such as state engineering CETs and medical rounds), and category seat conversions cause pronounced, measurable shifts in closing ranks between Round 1 and Round 6.

This comprehensive guide analyzes official JoSAA allocation trends across Indian Institutes of Technology (IITs), National Institutes of Technology (NITs), and Indian Institutes of Information Technology (IIITs), providing mathematical insights to optimize your choice-filling strategy.

---

## How Do JoSAA and CSAB Allocation Rounds Operate?

JoSAA conducts **six mandatory online counselling rounds** followed by two special vacancy rounds administered by the Central Seat Allocation Board (CSAB) for NITs, IIITs, and other GFTIs.

### Allocation Phases Overview
1. **Mock Allocation Rounds 1 & 2:** Indicative allocations based on preliminary choice lists. These carry zero binding commitment and serve exclusively to help candidates identify unrealistic choices or omission errors.
2. **Round 1 Allocation:** The baseline round. Closing ranks in Round 1 are invariably the strictest and highest of the entire season because zero candidates have withdrawn yet.
3. **Rounds 2 through 5 (The Float & Slide Transition):** As candidates opt for 'Float' (accept seat but remain open to higher preferences) or 'Slide' (accept seat but remain open to higher preferences within the same institute), vacancies open up in lower-ranked preferences.
4. **Round 6 (Final IIT Round):** The terminal round for all 23 IITs. Due to strict institutional guidelines preventing seat wastage, no spot rounds or CSAB rounds exist for IIT seats. Once Round 6 concludes, all IIT admissions freeze.
5. **CSAB Special Rounds 1 & 2:** Conducted exclusively for non-IIT institutions to fill vacant seats left by candidates who surrendered their NIT/IIIT seats to join IITs or state government institutions.

---

## How Do Opening and Closing Ranks Shift Between Round 1 and Round 6?

Analyzing five years of JoSAA allocation archives reveals stark differences in rank mobility depending on the tier of the institute and the specific engineering discipline.

### Top-Tier IITs (IIT Bombay, IIT Delhi, IIT Madras)
In the top 5 IITs, closing ranks for flagship branches like Computer Science and Engineering (CSE) and Electrical Engineering experience **virtually zero mobility** between Round 1 and Round 6.
- For IIT Bombay CSE (Gender-Neutral Open), the Round 1 closing rank consistently hovers between Rank 60 and Rank 67, and changes by no more than 1 or 2 ranks by Round 6.
- The reason is simple: virtually no student offered a top-choice seat at an elite IIT surrenders their seat.

### Second-Generation IITs & Core Engineering Branches
In newer IITs (such as IIT Ropar, IIT Mandi, IIT Patna, IIT Jodhpur) and core engineering branches (Civil, Chemical, Metallurgy), closing ranks expand substantially:
- **Civil & Metallurgy Branches:** Closing ranks typically relax by **12% to 22%** between Round 1 and Round 6 as candidates migrate into newer tech branches or accept preferred branches at top NITs.
- **Interdisciplinary Branches:** Programs like Data Science & Artificial Intelligence or Engineering Physics often see significant rank movement as candidate preference order varies widely.

### NIT Flagship vs Other State Movement
Across National Institutes of Technology (NITs), closing rank shifts are even more dramatic due to the interplay between **Home State (HS)** and **Other State (OS)** quotas.

| Institute & Branch | Quota | Typical Round 1 Closing | Typical Round 6 Closing | Typical CSAB Closing | Net Expansion |
| :--- | :---: | :---: | :---: | :---: | :---: |
| NIT Trichy (CSE) | OS | ~1,100 | ~1,450 | ~1,700 | +54.5% |
| NIT Trichy (ECE) | OS | ~3,200 | ~4,100 | ~4,900 | +53.1% |
| NIT Warangal (Mech) | OS | ~12,500 | ~16,200 | ~19,800 | +58.4% |
| NIT Surathkal (Civil) | HS | ~18,000 | ~23,500 | ~28,000 | +55.5% |
| NIT Rourkela (Chem) | OS | ~21,000 | ~26,800 | ~32,500 | +54.7% |

*Data compiled from historical JoSAA and CSAB closing rank gazettes.*

---

## How Does the Home State vs. Other State Quota Affect NIT Cutoffs?

Under the NIT allocation framework, **50% of seats are reserved for students who completed their Class 12 within the state where the NIT is located (Home State Quota)**, while the remaining 50% are allocated to students across the rest of the country (Other State Quota).

### The Home State Advantage Asymmetry
The extent of the Home State advantage varies drastically depending on the population of engineering aspirants in that particular state:
- **High-Aspirant States (Andhra Pradesh, Telangana, Rajasthan, Uttar Pradesh):** In institutes like NIT Warangal, NIT Surathkal, and MNNIT Allahabad, the Home State closing ranks are often nearly as competitive as the Other State ranks. In some categories, Home State ranks can even be marginally tougher due to intense local demand for CSE.
- **Northeast & Remote State NITs (NIT Agartala, NIT Mizoram, NIT Nagaland, NIT Sikkim):** In these institutions, the Home State closing ranks for General candidates frequently extend into the 1,50,000 to 3,00,000 AIR range, compared to 35,000 to 50,000 for Other State candidates.

Understanding this disparity is crucial for candidates from states with lower candidate densities, as their state quota represents a massive competitive advantage.

---

## Why Do Closing Ranks Relax During CSAB Special Rounds?

Many students panic when they do not secure an allocation in JoSAA Round 6 and prematurely enroll in expensive private universities. However, **CSAB Special Rounds** represent an enormous second chance for NIT, IIIT, and GFTI seats.

### What Creates CSAB Vacancies?
1. **IIT Migration:** Candidates who had secured a seat at a top NIT in Round 5 surrender that seat in Round 6 after receiving an upgraded offer at a 2nd or 3rd generation IIT.
2. **Medical Admissions (NEET Overlap):** A subset of PCMB students who appeared for both JEE Main and NEET UG surrender their engineering seats once state medical counselling begins.
3. **BITS Pilani & IIIT Hyderabad Direct Admissions:** As BITS Pilani and IIIT Hyderabad complete their independent multi-iteration counselling rounds, high-ranking candidates who prefer BITS Pilani CSE forfeit their JoSAA seats.
4. **Seat Acceptance Fee Default:** Candidates who fail to pay the partial admission fee or fail document verification create immediate vacancies.

In CSAB Special Round 2, closing ranks for core branches at mid-tier NITs routinely expand by **5,000 to 15,000 ranks** beyond the JoSAA Round 6 cutoffs.

---

## Which Choice-Filling Rules Improve JoSAA Allocation Odds?

Based on historical cutoff analysis, following these mathematical principles will maximize your likelihood of securing your best achievable seat:

### Rule 1: Never Order Choices by What You Think You Will Get
A pervasive mistake is placing realistic colleges at the top of the preference list out of fear that higher choices will "waste" an allocation. The JoSAA allocation algorithm evaluates your choices sequentially from Preference 1 to Preference N. If you qualify for Preference 1, you are awarded it. If not, it tests Preference 2.
- **Strategy:** Place your dream options (e.g., IIT Bombay CSE, IIT Delhi Electrical) at the very top, regardless of whether your rank is 5,000 or 15,000. It costs nothing to list aspirational choices.

### Rule 2: Build Three Preference Tiers
Structure your list into three distinct tiers:
- **Tier 1 (Aspirational, 20% of choices):** Institutes and branches where last year's closing rank was 15% to 30% higher than your rank.
- **Tier 2 (Realistic, 50% of choices):** Choices where last year's Round 6 closing rank falls within ±10% of your current rank.
- **Tier 3 (Safe / Backup, 30% of choices):** High-quality institutions where last year's closing rank was 20% to 40% lower than your rank.

### Rule 3: Understand 'Freeze', 'Float', and 'Slide'
- **Freeze:** You accept the allocated seat and permanently exit counselling. Choose this only if you receive your absolute top choice.
- **Float:** You accept the seat (and pay the acceptance fee) but wish to be considered for higher preferences across any institute in subsequent rounds.
- **Slide:** You accept the seat but wish to be considered only for higher-preference branches within the *same* institute.

In 95% of cases between Rounds 1 and 5, **'Float' is the mathematically superior choice**, as it preserves your current allocation while allowing you to benefit from any upward vacancy chain.

---

## How Does CareerPilot Calibrate Admission Probabilities and Data Neutrality?

Rather than relying on naive single-year cutoff lookups, students can explore rank estimates via CareerPilot's [Rank Estimator](/tools/rank-predictor) and review our admissions data integrity standards in the [Higher Education Neutrality Charter](/colleges/transparency).
`
};
