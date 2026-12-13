import type { Client, DocumentRef, Meeting, MemorySeed } from "../types";

/**
 * Synthetic clients for the Throughline demo. Every person, number and
 * document is invented. No real personal data.
 */

const mayaMeetings: Meeting[] = [
  {
    id: "maya-2026-02-11",
    clientId: "maya",
    date: "2026-02-11",
    kind: "annual review",
    title: "Annual review with Alex",
    notes:
      "Maya came in with Alex for the annual review. Meridian Design Studio had its best year; revenue up 22% to $1.4M, but she pays herself only $180k and the rest stays in the business. She wants to retire at 62 if the business can be sold, but she does not want to count on a sale. Emergency fund is 4 months. Jun starts college in 2031, Ada in 2036. She said something that stuck with me: 'I don't mind risk in the market, I mind risk I can't see.' She is worried about her mother's care costs - Wei-Lin is 74 and the family is not sure how long she can live alone. We agreed to keep 12 months of expenses in cash by year end. She wants everything in one place because her CPA and her attorney each have a different half of the picture.",
    memories: [
      {
        key: "maya-01",
        type: "fact",
        text: "Maya is the founder of Meridian Design Studio and pays herself $180k while retaining earnings in the business.",
        quote: "she pays herself only $180k and the rest stays in the business",
        status: "shared",
      },
      {
        key: "maya-02",
        type: "goal",
        text: "Wants to retire at 62 if possible, but does not want the plan to depend on a business sale.",
        quote: "She wants to retire at 62 if the business can be sold, but she does not want to count on a sale.",
        status: "shared",
      },
      {
        key: "maya-03",
        type: "signal",
        text: "Cares more about risk she cannot see than about market volatility.",
        quote: "I don't mind risk in the market, I mind risk I can't see.",
        status: "shared",
      },
      {
        key: "maya-04",
        type: "signal",
        text: "Worried about her mother Wei-Lin's care costs and how long she can live alone.",
        quote: "She is worried about her mother's care costs",
        status: "shared",
      },
      {
        key: "maya-05",
        type: "goal",
        text: "Build a 12-month cash reserve by the end of 2026.",
        quote: "We agreed to keep 12 months of expenses in cash by year end.",
        status: "shared",
      },
      {
        key: "maya-06",
        type: "event",
        text: "Jun starts college in 2031 and Ada in 2036.",
        quote: "Jun starts college in 2031, Ada in 2036.",
        status: "shared",
      },
      {
        key: "maya-07",
        type: "preference",
        text: "Wants one place that holds her CPA's, attorney's and advisor's half-views together.",
        quote: "She wants everything in one place because her CPA and her attorney each have a different half of the picture",
        status: "shared",
      },
    ],
  },
  {
    id: "maya-2026-06-03",
    clientId: "maya",
    date: "2026-06-03",
    kind: "planning session",
    title: "Planning session - pay, retirement age, care",
    notes:
      "Planning session with Maya. The studio hired a COO, so she can step back from delivery. She is considering paying herself more ($240k) and putting $60k into a solo 401(k). We modeled retiring at 60 instead of 62 - she liked the idea of 'retiring from running, not from working' and may consult part-time. College: Jun is now looking at private schools; the 529 covers about half. Wei-Lin moved in with them in April, and Maya admitted the care costs are already 'more than we budgeted' - about $2,800/month. She asked whether we should pause the 12-month cash goal to fund a home renovation for the in-law suite; I said no, keep the reserve. She uses the phrase 'I want to be the calm one' about family decisions.",
    memories: [
      {
        key: "maya-08",
        type: "event",
        text: "Wei-Lin moved in with the family in April 2026.",
        quote: "Wei-Lin moved in with them in April",
        status: "shared",
      },
      {
        key: "maya-09",
        type: "fact",
        text: "Care costs are already about $2,800/month, more than the family budgeted.",
        quote: "about $2,800/month",
        status: "shared",
      },
      {
        key: "maya-10",
        type: "goal",
        text: "Considering retiring at 60 and consulting part-time: retiring from running, not from working.",
        quote: "retiring from running, not from working",
        status: "shared",
      },
      {
        key: "maya-11",
        type: "goal",
        text: "Considering raising her salary to $240k and contributing $60k to a solo 401(k).",
        quote: "paying herself more ($240k) and putting $60k into a solo 401(k)",
        status: "shared",
      },
      {
        key: "maya-12",
        type: "preference",
        text: "Wants to be the calm one in family decisions; values steadiness over speed.",
        quote: "I want to be the calm one",
        status: "shared",
      },
      {
        key: "maya-13",
        type: "open_loop",
        text: "Jun may choose a private college; the 529 covers about half.",
        quote: "the 529 covers about half",
        status: "shared",
      },
      {
        key: "maya-14",
        type: "decision",
        text: "Keep the 12-month cash reserve instead of pausing it for the in-law suite renovation.",
        quote: "I said no, keep the reserve",
        status: "shared",
      },
    ],
  },
  {
    id: "maya-2026-10-14",
    clientId: "maya",
    date: "2026-10-14",
    kind: "ad hoc call",
    title: "Call after Wei-Lin's hospital stay",
    notes:
      "Call with Maya after her mother's hospital stay. Wei-Lin needs a higher level of care; the family is looking at assisted living at $7,200/month or home care at $5,400/month. Maya is the executor and the decision-maker, and her brother is 'not in the weeds'. She asked what happens if the money runs out. We reviewed the studio's cash position - strong - and she floated selling the studio earlier than planned. She also mentioned Jun's college applications are due, and the private-school price tag is now real. She said: 'I can handle the money part if I know what I'm choosing.'",
    memories: [
      {
        key: "maya-15",
        type: "event",
        text: "Wei-Lin had a hospital stay and now needs a higher level of care.",
        quote: "Wei-Lin needs a higher level of care",
        status: "shared",
      },
      {
        key: "maya-16",
        type: "fact",
        text: "Assisted living is quoted at $7,200/month; home care at $5,400/month.",
        quote: "assisted living at $7,200/month or home care at $5,400/month",
        status: "shared",
      },
      {
        key: "maya-17",
        type: "fact",
        text: "Maya is her mother's executor and decision-maker; her brother is not involved in the details.",
        quote: "her brother is 'not in the weeds'",
        status: "shared",
      },
      {
        key: "maya-18",
        type: "signal",
        text: "Wants to understand the tradeoff, not just the number: she can handle money if she knows what she is choosing.",
        quote: "I can handle the money part if I know what I'm choosing.",
        status: "shared",
      },
      {
        key: "maya-19",
        type: "open_loop",
        text: "What happens if Wei-Lin's care money runs out?",
        quote: "She asked what happens if the money runs out.",
        status: "shared",
      },
      {
        key: "maya-20",
        type: "decision",
        text: "Floated selling the studio earlier than planned.",
        quote: "she floated selling the studio earlier than planned",
        status: "shared",
      },
      {
        key: "maya-21",
        type: "event",
        text: "Jun's college applications are due; private-school costs are now real.",
        quote: "Jun's college applications are due",
        status: "shared",
      },
    ],
  },
];

const okaforMeetings: Meeting[] = [
  {
    id: "okafor-2026-01-22",
    clientId: "okafor",
    date: "2026-01-22",
    kind: "annual review",
    title: "Annual review - the year of the pension statement",
    notes:
      "Robert and Lillian came in together. Robert teaches history, Lillian is a nursing instructor at the community college. They finally brought the pension statements. Robert can retire at 60 with a reduced pension; full pension at 62. Lillian said she is done at 60, 'no maybes'. They want to travel while they can still walk the trails. Lillian's scare last year came up: she said it changed how she thinks about time. They have no mortgage. Their daughter is in Denver with two grandkids, and they want to be able to go. They asked whether they should take Social Security at 62 or wait.",
    memories: [
      {
        key: "okafor-01",
        type: "fact",
        text: "Robert teaches history; Lillian is a nursing instructor. Both plan to retire at 60.",
        quote: "Robert teaches history, Lillian is a nursing instructor",
        status: "shared",
      },
      {
        key: "okafor-02",
        type: "fact",
        text: "Robert's pension is reduced at 60 and full at 62.",
        quote: "Robert can retire at 60 with a reduced pension; full pension at 62.",
        status: "shared",
      },
      {
        key: "okafor-03",
        type: "goal",
        text: "Travel while healthy: they want to walk the trails, not just see them.",
        quote: "They want to travel while they can still walk the trails.",
        status: "shared",
      },
      {
        key: "okafor-04",
        type: "signal",
        text: "Lillian's health scare changed how she thinks about time.",
        quote: "she said it changed how she thinks about time",
        status: "shared",
      },
      {
        key: "okafor-05",
        type: "fact",
        text: "No mortgage. Daughter and two grandchildren live in Denver.",
        quote: "They have no mortgage.",
        status: "shared",
      },
      {
        key: "okafor-06",
        type: "open_loop",
        text: "Decide when to take Social Security: 62 or wait.",
        quote: "They asked whether they should take Social Security at 62 or wait.",
        status: "shared",
      },
    ],
  },
  {
    id: "okafor-2026-05-14",
    clientId: "okafor",
    date: "2026-05-14",
    kind: "planning session",
    title: "Early retirement offer and the Denver question",
    notes:
      "Planning session. Robert's district announced an early retirement offer for next spring - his number would be 58 with a bridge. Lillian looked it up while we talked and was excited, then quiet. They said moving to Denver is 'the dream' but they do not want to be a burden on their daughter. Lillian's oncologist moved her checkups to every six months. They asked about long-term care insurance - Lillian's family has a history of needing care. Robert keeps saying 'I don't want to be rich in the hospital'. They would need to sell this house for the move.",
    memories: [
      {
        key: "okafor-07",
        type: "event",
        text: "Robert's district announced an early retirement offer for next spring; he would be 58 with a bridge.",
        quote: "early retirement offer for next spring - his number would be 58 with a bridge",
        status: "shared",
      },
      {
        key: "okafor-08",
        type: "goal",
        text: "Moving to Denver to be near their daughter and grandkids is the dream, but they do not want to be a burden.",
        quote: "moving to Denver is 'the dream' but they do not want to be a burden on their daughter",
        status: "shared",
      },
      {
        key: "okafor-09",
        type: "event",
        text: "Lillian's checkups moved to every six months.",
        quote: "Lillian's oncologist moved her checkups to every six months",
        status: "shared",
      },
      {
        key: "okafor-10",
        type: "open_loop",
        text: "Considering long-term care insurance given Lillian's family history.",
        quote: "They asked about long-term care insurance",
        status: "shared",
      },
      {
        key: "okafor-11",
        type: "signal",
        text: "Robert values time over money: he does not want to be rich in the hospital.",
        quote: "I don't want to be rich in the hospital",
        status: "shared",
      },
      {
        key: "okafor-12",
        type: "goal",
        text: "Would sell the current house to fund a move to Denver.",
        quote: "They would need to sell this house for the move.",
        status: "shared",
      },
    ],
  },
  {
    id: "okafor-2026-09-09",
    clientId: "okafor",
    date: "2026-09-09",
    kind: "ad hoc call",
    title: "The quiet call about Lillian",
    notes:
      "Lillian called alone. She said she does not want Robert to retire early just because she is scared - she wants the plan to work if she is fine, not only if she is not. She asked me not to raise the health question in front of him again unless she does. They are going to Denver in October to look at houses. Robert has been looking at a 'simple life' spreadsheet with their grandkids' names on it. She said: 'I want us to be the people who planned, not the people who panicked.'",
    memories: [
      {
        key: "okafor-13",
        type: "signal",
        text: "Does not want Robert to retire early out of fear; wants a plan that works if she is fine.",
        quote: "she wants the plan to work if she is fine, not only if she is not",
        status: "private",
      },
      {
        key: "okafor-14",
        type: "preference",
        text: "Asked us not to raise her health question in front of Robert unless she does.",
        quote: "She asked me not to raise the health question in front of him again unless she does",
        status: "private",
      },
      {
        key: "okafor-15",
        type: "event",
        text: "House-hunting trip to Denver in October.",
        quote: "They are going to Denver in October to look at houses",
        status: "shared",
      },
      {
        key: "okafor-16",
        type: "signal",
        text: "Wants to be the people who planned, not the people who panicked.",
        quote: "I want us to be the people who planned, not the people who panicked",
        status: "shared",
      },
      {
        key: "okafor-17",
        type: "fact",
        text: "Robert keeps a 'simple life' spreadsheet that includes the grandkids' names.",
        quote: "a 'simple life' spreadsheet with their grandkids' names on it",
        status: "shared",
      },
    ],
  },
];

const danielMeetings: Meeting[] = [
  {
    id: "daniel-2026-02-19",
    clientId: "daniel",
    date: "2026-02-19",
    kind: "annual review",
    title: "Annual review - the first real budget",
    notes:
      "Daniel and Priya. Daniel is a senior engineer at a mid-size logistics company; Priya is a product manager at a health startup. They are expecting their first child in August. Student loans: $38k at 5.8%. They want a house by 2029, ideally a three-bedroom near Priya's parents. Emergency fund is 2 months. Daniel sends $500/month to his parents in Cebu. He said: 'I am one layoff away from a completely different life.' They want to automate savings so they do not have to decide every month.",
    memories: [
      {
        key: "daniel-01",
        type: "event",
        text: "Expecting their first child in August 2026.",
        quote: "They are expecting their first child in August",
        status: "shared",
      },
      {
        key: "daniel-02",
        type: "fact",
        text: "Student loans are $38k at 5.8%.",
        quote: "Student loans: $38k at 5.8%",
        status: "shared",
      },
      {
        key: "daniel-03",
        type: "goal",
        text: "Want a three-bedroom house near Priya's parents by 2029.",
        quote: "They want a house by 2029, ideally a three-bedroom near Priya's parents",
        status: "shared",
      },
      {
        key: "daniel-04",
        type: "fact",
        text: "Daniel sends $500/month to his parents in Cebu.",
        quote: "Daniel sends $500/month to his parents in Cebu",
        status: "shared",
      },
      {
        key: "daniel-05",
        type: "signal",
        text: "Job-loss anxiety: feels one layoff away from a different life.",
        quote: "I am one layoff away from a completely different life.",
        status: "shared",
      },
      {
        key: "daniel-06",
        type: "preference",
        text: "Wants savings automated so they do not have to decide every month.",
        quote: "They want to automate savings so they do not have to decide every month.",
        status: "shared",
      },
    ],
  },
  {
    id: "daniel-2026-07-16",
    clientId: "daniel",
    date: "2026-07-16",
    kind: "planning session",
    title: "Pre-baby planning and the emergency fund",
    notes:
      "Planning before the baby. Priya may take 4 months off; they estimate a $12k income drop. We set a goal of 6 months of expenses in cash before August 2027. Daniel's company announced a reorg in June - he survived it but two teammates were let go. He asked about severance and whether we should pause the house fund. They decided to split new savings 70/30 between the emergency fund and the house fund. Priya said the house can wait a year if it has to. Daniel mentioned he might interview in the fall.",
    memories: [
      {
        key: "daniel-07",
        type: "event",
        text: "Priya may take 4 months off; estimated $12k income drop.",
        quote: "Priya may take 4 months off; they estimate a $12k income drop",
        status: "shared",
      },
      {
        key: "daniel-08",
        type: "goal",
        text: "Build 6 months of expenses in cash by August 2027.",
        quote: "We set a goal of 6 months of expenses in cash before August 2027",
        status: "shared",
      },
      {
        key: "daniel-09",
        type: "event",
        text: "A June reorg at Daniel's company; two teammates were let go.",
        quote: "Daniel's company announced a reorg in June - he survived it but two teammates were let go",
        status: "shared",
      },
      {
        key: "daniel-10",
        type: "decision",
        text: "Split new savings 70/30 between the emergency fund and the house fund.",
        quote: "They decided to split new savings 70/30 between the emergency fund and the house fund",
        status: "shared",
      },
      {
        key: "daniel-11",
        type: "goal",
        text: "Priya is open to delaying the house by a year if needed.",
        quote: "Priya said the house can wait a year if it has to",
        status: "shared",
      },
      {
        key: "daniel-12",
        type: "open_loop",
        text: "Daniel may interview elsewhere in the fall.",
        quote: "Daniel mentioned he might interview in the fall",
        status: "shared",
      },
    ],
  },
  {
    id: "daniel-2026-11-05",
    clientId: "daniel",
    date: "2026-11-05",
    kind: "ad hoc call",
    title: "After the offer",
    notes:
      "Daniel got an offer: 18% more base at a Series B, but less stability and a 45-minute commute. Priya goes back to work in December. Baby Noor is healthy. The emergency fund is at 4 months. He asked whether to take the offer 'for the long run or the short run'. He also said his father had a stroke and they may need to send more money. He is tired. He asked: 'What would you do?' I said I would protect the emergency fund first. He is deciding by the end of the month.",
    memories: [
      {
        key: "daniel-13",
        type: "event",
        text: "Job offer: 18% more base at a Series B, less stability, 45-minute commute.",
        quote: "18% more base at a Series B, but less stability and a 45-minute commute",
        status: "shared",
      },
      {
        key: "daniel-14",
        type: "event",
        text: "Priya returns to work in December; baby Noor is healthy.",
        quote: "Priya goes back to work in December",
        status: "shared",
      },
      {
        key: "daniel-15",
        type: "fact",
        text: "Emergency fund is at 4 months.",
        quote: "The emergency fund is at 4 months",
        status: "shared",
      },
      {
        key: "daniel-16",
        type: "event",
        text: "His father had a stroke; they may need to send more money.",
        quote: "his father had a stroke and they may need to send more money",
        status: "shared",
      },
      {
        key: "daniel-17",
        type: "signal",
        text: "Exhausted and looking for permission, not just analysis.",
        quote: "He is tired.",
        status: "shared",
      },
      {
        key: "daniel-18",
        type: "open_loop",
        text: "Deciding on the job offer by the end of the month.",
        quote: "He is deciding by the end of the month",
        status: "shared",
      },
    ],
  },
];

const mayaDocuments: DocumentRef[] = [
  {
    id: "maya-doc-studio",
    filename: "meridian-studio-2025-financials.md",
    kind: "statement",
    content:
      "# Meridian Design Studio - 2025 (synthetic)\n\nRevenue: $1,400,000 (+22% YoY)\nOwner salary: $180,000\nRetained earnings: $215,000\nCash on hand: $310,000\nOutstanding line of credit: $0\n\nFounder: Maya Chen. The studio has 14 employees and a new COO, hired March 2026.",
  },
  {
    id: "maya-doc-budget",
    filename: "chen-household-budget-2026.csv",
    kind: "statement",
    content:
      "category,monthly_usd\nhousing,4100\nchildcare_and_activities,1900\ncare_for_wei_lin,2800\ninsurance,720\ndiscretionary,2400\nsavings,4000\n\n# Synthetic household budget. Mortgage balance $410,000 at 5.1%.",
  },
  {
    id: "maya-doc-care",
    filename: "wei-lin-care-options.md",
    kind: "research",
    content:
      "# Care options (synthetic quotes)\n\n- Assisted living, memory care unit: $7,200/month, includes meals and medication management.\n- Home care, 40 hours/week: $5,400/month, family provides nights and weekends.\n- Adult day program: $1,900/month, does not cover nights.\n\nMedicaid spend-down rules apply only after a qualified spend-down period; the family should speak with an elder-law attorney.",
  },
];

const okaforDocuments: DocumentRef[] = [
  {
    id: "okafor-doc-pension",
    filename: "okafor-pension-summary-2026.md",
    kind: "statement",
    content:
      "# Pension summary (synthetic)\n\nRobert Okafor: reduced pension at 60 = $3,100/month; full at 62 = $3,850/month.\nLillian Okafor: community college pension at 60 = $1,450/month.\nBoth qualify for Social Security; estimated at 62: $2,050 and $1,380.\nNo mortgage. Home value estimate: $540,000.",
  },
  {
    id: "okafor-doc-ltc",
    filename: "ltc-insurance-comparison.md",
    kind: "research",
    content:
      "# Long-term care insurance comparison (synthetic)\n\n- Traditional LTC, couple, $150/day benefit, 3-year pool: about $4,800/year combined.\n- Hybrid life/LTC, $100k single premium: about $6,200/year for 5 years.\n- No insurance: self-fund from assets, expected $90,000/year for 3 years in this state.\n\nFamily history on Lillian's side includes two relatives who needed years of care.",
  },
  {
    id: "okafor-doc-ss",
    filename: "social-security-timing-notes.md",
    kind: "plan",
    content:
      "# Social Security timing (synthetic notes)\n\nClaiming at 62 reduces the benefit by about 30% versus full retirement age (67).\nWaiting to 70 increases it by about 24% over FRA.\nBreak-even from 62 to 67 is roughly age 78; from 67 to 70 roughly age 82.\nIf travel in the first decade matters more than lifetime totals, an earlier claim can still be rational.",
  },
];

const danielDocuments: DocumentRef[] = [
  {
    id: "daniel-doc-loans",
    filename: "reyes-student-loans.md",
    kind: "statement",
    content:
      "# Student loans (synthetic)\n\nBalance: $38,000 at 5.8%\nMinimum: $410/month\nPlan: standard 10-year, 6 years remaining\n\n# Priya's loan: $0 (paid off 2025)",
  },
  {
    id: "daniel-doc-offer",
    filename: "series-b-offer-summary.md",
    kind: "plan",
    content:
      "# Offer summary (synthetic)\n\nBase: +18% ($185,000 -> $218,300)\nEquity: 0.15% over 4 years, 1-year cliff\nCommute: 45 minutes each way\nRunway: company says 20 months at current burn\nBenefits: 3 months parental leave, better health plan",
  },
  {
    id: "daniel-doc-budget",
    filename: "reyes-cashflow-2026.csv",
    kind: "statement",
    content:
      "category,monthly_usd\nrent,2600\nloans,410\nfamily_support,500\nchildcare,900\nsavings,1200\ndiscretionary,900\n\n# One income until December, then two.",
  },
];

export const firmDocuments: DocumentRef[] = [
  {
    id: "firm-planning-standards",
    filename: "planning-standards.md",
    kind: "policy",
    content:
      "# Throughline planning standards (synthetic advisory firm)\n\n1. Projections use the engagement's stated return and inflation assumptions; the default illustration is 5.5% nominal return and 2.5% inflation.\n2. A single projection is an illustration, never a promise. Always show the funded ratio and the first shortfall year.\n3. Never recommend a product; describe the tradeoff and the decision the client is making.\n4. Long-term care costs are modelled as today's cost inflated annually.\n5. Every figure shown to a client must come from the deterministic engine, never from a language model.",
  },
  {
    id: "firm-compliance",
    filename: "compliance-advice-policy.md",
    kind: "policy",
    content:
      "# Advice traceability policy (synthetic advisory firm)\n\n1. Any recommendation shown to a client must be traceable to the memories and documents that supported it.\n2. Internal risk signals and agent confidence scores are never included in a client-facing summary.\n3. Client summaries require advisor approval before sharing.\n4. A memory that is promoted to shared knowledge must have a named human approver.\n5. Health information is private by default; it is shared only with explicit consent.",
  },
  {
    id: "firm-capture",
    filename: "meeting-capture-standard.md",
    kind: "policy",
    content:
      "# Meeting capture standard (synthetic advisory firm)\n\n1. Capture signals in the client's own words, with the exact quote.\n2. Never infer a goal without a supporting quote.\n3. Separate facts, goals, events, decisions, open loops and signals.\n4. If a note is ambiguous, mark it an open loop instead of guessing.\n5. The advisor decides what becomes shared memory; agents may only propose.",
  },
];

export const clients: Client[] = [
  {
    id: "maya",
    name: "Maya Chen",
    household: "Chen-Mercer household",
    age: 41,
    occupation: "Founder, Meridian Design Studio",
    risk: "Growth-oriented, moderate tolerance",
    summary:
      "Business owner with two college-bound kids and a mother whose care needs are escalating. Values steadiness and understanding the tradeoff.",
    nextMeeting: { at: "2026-12-16T10:00:00", purpose: "Quarterly review and long-term care question" },
    plan: {
      currentAge: 41,
      retireAge: 62,
      assets: 1350000,
      annualContribution: 36000,
      retirementExpenses: 110000,
      income: 260000,
      annualSavings: 48000,
      goals: [
        { name: "Jun college", amount: 120000, year: 2031, kind: "education" },
        { name: "Ada college", amount: 160000, year: 2036, kind: "education" },
        { name: "Emergency reserve", amount: 60000, year: 2027, kind: "emergency" },
      ],
      assumptionReturn: 0.055,
      assumptionInflation: 0.025,
    },
    documents: mayaDocuments,
    meetings: mayaMeetings,
  },
  {
    id: "okafor",
    name: "Robert & Lillian Okafor",
    household: "Okafor household",
    age: 58,
    occupation: "Teachers - history and nursing",
    risk: "Conservative, income-focused",
    summary:
      "A couple within sight of retirement, weighing an early offer and a move to Denver, with a health scare shaping how they talk about time.",
    nextMeeting: { at: "2026-12-18T14:00:00", purpose: "Early retirement offer decision" },
    plan: {
      currentAge: 58,
      retireAge: 60,
      assets: 980000,
      annualContribution: 24000,
      retirementExpenses: 86000,
      income: 154000,
      annualSavings: 26000,
      goals: [
        { name: "Denver move", amount: 80000, year: 2028, kind: "home" },
        { name: "Travel first decade", amount: 60000, year: 2029, kind: "other" },
      ],
      assumptionReturn: 0.045,
      assumptionInflation: 0.025,
    },
    documents: okaforDocuments,
    meetings: okaforMeetings,
  },
  {
    id: "daniel",
    name: "Daniel Reyes",
    household: "Reyes household",
    age: 34,
    occupation: "Senior software engineer",
    risk: "Growth-oriented, high tolerance",
    summary:
      "A young family with a new baby, student loans and a job decision, supporting parents overseas. Wants safety more than optimisation.",
    nextMeeting: { at: "2026-12-15T09:30:00", purpose: "Job offer decision and emergency fund" },
    plan: {
      currentAge: 34,
      retireAge: 65,
      assets: 210000,
      annualContribution: 18000,
      retirementExpenses: 75000,
      income: 185000,
      annualSavings: 14400,
      goals: [
        { name: "House down payment", amount: 120000, year: 2029, kind: "home" },
        { name: "Emergency fund", amount: 30000, year: 2027, kind: "emergency" },
      ],
      assumptionReturn: 0.06,
      assumptionInflation: 0.025,
    },
    documents: danielDocuments,
    meetings: danielMeetings,
  },
];

export function clientById(id: string): Client | undefined {
  return clients.find((client) => client.id === id);
}

export function allMemories(): (MemorySeed & { meetingId: string; clientId: string })[] {
  return clients.flatMap((client) =>
    client.meetings.flatMap((meeting) =>
      meeting.memories.map((memory) => ({ ...memory, meetingId: meeting.id, clientId: client.id })),
    ),
  );
}
