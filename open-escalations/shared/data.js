/* Sample data shared by every direction: fake leads and team members, no real customer data.
   ESC_DATA.openEscalations(state) returns what GET /v1/lead-notes/open-escalations would give that user in that state,
   already read into the app's shape ({ items, hasMore }). Fields marked "API needed" are NOT in that read today. */
(function () {
  const NOW = Date.parse("2026-12-09T12:20:00Z"); // 17:50 IST, the time of the call
  const MIN = 60000;

  // The business's team (GET team members: data available in the app today)
  const TEAM = [
    { id: 101, name: "Megha Sethi", role: "OWNER" },
    { id: 102, name: "Rohit Verma", role: "ADMIN" },
    { id: 103, name: "Priya Nair", role: "TEAM_MEMBER" },
    { id: 104, name: "Arjun Mehta", role: "TEAM_MEMBER" },
  ];
  // Who is looking: the agent Priya (state "agent") or the owner Megha (every other state)
  const AGENT = 103;
  const OWNER = 101;

  // Reasons as the app labels them (escalationUtils REASON_LABEL_KEYS → en.json)
  const REASONS = {
    user_request: "Asked for a person",
    irate: "Unhappy with the service",
    buying_signal: "Ready to buy",
    no_answer: "Answer not found",
    slot_confirmation: "Confirm a call time",
    guardrails: "Business rule",
  };

  const FIRST = ["Aarav", "Diya", "Kabir", "Ananya", "Vihaan", "Isha", "Reyansh", "Myra", "Arnav", "Saanvi", "Ayaan",
    "Kiara", "Dhruv", "Anika", "Ishaan", "Navya", "Rudra", "Tara", "Veer", "Zoya", "Shaurya", "Riya", "Advik"];
  const LAST = ["Sharma", "Iyer", "Khan", "Gupta", "Reddy", "Das", "Joshi", "Bose", "Pillai", "Kapoor", "Malhotra",
    "Rao", "Saxena", "Menon", "Chopra", "Bhat", "Kulkarni", "Ghosh", "Patil", "Sinha", "Mishra", "Desai", "Naidu"];

  const WHY = {
    user_request: "says they have been trying to reach their account manager for 4–5 days without a response and asked for a human agent.",
    irate: "is upset that their order arrived damaged and the replacement hasn't shipped after a week.",
    buying_signal: "asked for a quote for the 50-seat annual plan and wants to pay today.",
    no_answer: "asked whether the clinic accepts their insurance; the knowledge base has no answer.",
    slot_confirmation: "asked for a call tomorrow at 11:00 AM instead of the booked slot.",
    guardrails: "asked for a refund outside the 30-day window; the business rule needs a person to decide.",
  };
  const ASK = {
    user_request: "Call or message them back today.",
    irate: "Confirm the replacement's dispatch date.",
    buying_signal: "Send the annual-plan quote.",
    no_answer: "Tell them which insurers you accept.",
    slot_confirmation: "Confirm the new call time.",
    guardrails: "Approve or decline the refund.",
  };

  const reasonKeys = Object.keys(REASONS);
  // 23 open escalations, newest first; minutes ago spread like a busy afternoon (the oldest waits ~2 days)
  const AGES = [3, 9, 14, 26, 41, 58, 75, 96, 120, 145, 180, 214, 260, 320, 421, 540, 700, 860, 1020, 1300, 1700, 2200, 2900];
  const ALL = AGES.map(function (minutes, i) {
    const reason = reasonKeys[(i * 5 + 1) % reasonKeys.length];
    const urgency = reason === "irate" || reason === "user_request" || reason === "buying_signal" ? "high" : "normal";
    // Assigned: the agent gets every third, Arjun some, a few are unassigned (they go to owners and admins)
    const assigned = i % 3 === 0 ? AGENT : i % 5 === 2 ? null : i % 2 === 0 ? 104 : 102;
    const name = FIRST[i] + " " + LAST[(i * 7) % LAST.length];
    return {
      kind: "escalation",
      escalation_id: 880100 + i,
      note: {
        id: 880100 + i,
        lead_id: 5100 + i,
        type: "ESCALATION",
        source: "SUPERBOT",
        urgency: urgency,
        escalation_reason: reason,
        reason_label: REASONS[reason],
        why: "Lead " + name + " " + WHY[reason],
        ask: ASK[reason],
        created_at: new Date(NOW - minutes * MIN).toISOString(),
      },
      lead: {
        id: 5100 + i,
        name: name,
        contact_number: "91******" + String(100 + ((i * 37) % 900)).slice(-3),
        assigned_to: assigned,
      },
      // API needed: not in the open-escalations read today (see BRIEF.md)
      apiNeeded: {
        reminders: i % 4 === 1 ? 2 : i % 6 === 3 ? 1 : 0,
        recipients: assigned ? [assigned, OWNER] : [OWNER, 102],
      },
    };
  });

  // What each state's user gets from the read (newest first, at most 20, hasMore when older ones wait)
  function openEscalations(state) {
    if (state === "empty") return { items: [], hasMore: false };
    if (state === "loading" || state === "error") return null;
    if (state === "agent") {
      const mine = ALL.filter(function (e) { return e.lead.assigned_to === AGENT; });
      return { items: mine, hasMore: false };
    }
    if (state === "few") return { items: ALL.slice(0, 3), hasMore: false };
    // owner (default) and overflow: this business's Superbot settings send every escalation to the owner as well, so
    // the owner's read holds them all (an unassigned lead's would reach owners and admins anyway); it caps at 20
    const forOwner = ALL;
    if (state === "overflow") return { items: forOwner.slice(0, 20), hasMore: true };
    return { items: forOwner.slice(0, 9), hasMore: false };
  }

  // Follow-ups due now for the same user (what the list button's Follow Ups drawer shows today)
  const FOLLOW_UPS = [
    { id: 770001, lead: "Neha Agarwal", contact: "91******412", due: NOW - 12 * MIN, note: "Share the revised quotation." },
    { id: 770002, lead: "Karan Singh", contact: "91******087", due: NOW + 25 * MIN, note: "Demo call for the clinic plan." },
    { id: 770003, lead: "Pooja Rana", contact: "91******356", due: NOW - 95 * MIN, note: "Check if the payment went through." },
  ];

  function ago(iso) {
    const m = Math.round((NOW - Date.parse(iso)) / MIN);
    if (m < 60) return m + "m ago";
    const h = Math.floor(m / 60);
    return h < 24 ? h + "h ago" : Math.floor(h / 24) + "d ago";
  }

  window.ESC_DATA = {
    NOW: NOW, TEAM: TEAM, AGENT: AGENT, OWNER: OWNER, REASONS: REASONS, ALL: ALL, FOLLOW_UPS: FOLLOW_UPS,
    openEscalations: openEscalations, ago: ago,
    member: function (id) { return TEAM.find(function (m) { return m.id === id; }) || null; },
    // ?state= and ?theme= from the showcase
    state: new URLSearchParams(location.search).get("state") || "owner",
    theme: new URLSearchParams(location.search).get("theme") || "light",
  };
  if (window.ESC_DATA.theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
})();
