/* Shared synthetic data for /engage/journey Kanban mockups (no real customer data). */
(function () {
  const TEAM = [
    { id: 101, name: "Megha Sethi", initials: "MS", role: "Owner" },
    { id: 102, name: "Rohit Verma", initials: "RV", role: "Admin" },
    { id: 103, name: "Priya Nair", initials: "PN", role: "Sales Rep" },
    { id: 104, name: "Arjun Mehta", initials: "AM", role: "Sales Rep" },
  ];

  const TAGS = {
    hot: { id: 1, title: "Hot Lead", color: "#ef5350" },
    vip: { id: 2, title: "VIP", color: "#cd52cf" },
    demo: { id: 3, title: "Demo", color: "#12b0ee" },
    renewal: { id: 4, title: "Renewal", color: "#12b347" },
    pricing: { id: 5, title: "Pricing", color: "#ed6c02" },
    wholesale: { id: 6, title: "Wholesale", color: "#3b82f6" },
  };

  const JOURNEYS = [
    {
      id: 1,
      name: "Sales pipeline",
      description: "Main WhatsApp & Instagram inbound sales",
      color: "#12b0ee",
      stages: [
        { id: 11, name: "New", color: "#12b0ee", total: 7, hasMore: true },
        { id: 12, name: "Auto follow up", color: "#3b82f6", total: 3, hasMore: false },
        { id: 13, name: "Follow up", color: "#ed6c02", total: 3, hasMore: false },
        { id: 14, name: "Interested", color: "#cd52cf", total: 2, hasMore: false },
        { id: 15, name: "Closed", color: "#64748b", total: 1, hasMore: false },
        { id: 16, name: "Sold", color: "#12b347", total: 3, hasMore: true },
      ],
    },
    {
      id: 2,
      name: "Website leads",
      description: "Enquiries from website chat widget",
      color: "#12b347",
      stages: [
        { id: 21, name: "New", color: "#12b0ee", total: 2, hasMore: false },
        { id: 22, name: "Contacted", color: "#ed6c02", total: 2, hasMore: false },
        { id: 23, name: "Demo booked", color: "#cd52cf", total: 1, hasMore: false },
        { id: 24, name: "Converted", color: "#12b347", total: 1, hasMore: false },
      ],
    },
    {
      id: 3,
      name: "Partner onboarding",
      description: "New agency & reseller applications",
      color: "#ed6c02",
      stages: [],
    },
  ];

  const LEADS = [
    // Stage 11: New
    {
      id: 1001,
      stageId: 11,
      name: "Aarav Sharma",
      company: "Kora Retail",
      contact_number: "+91 98110 •••42",
      channel: "whatsapp",
      unread: 2,
      tags: [TAGS.hot, TAGS.demo],
      last_message: { type: "text", text: "Can we book a walkthrough for 25 seats tomorrow?", time: "4m ago" },
      follow_up_time: "Today, 4:30 PM",
      follow_up_status: "due",
      assigned_user: TEAM[2],
      notes: ["Inbound from pricing page WhatsApp CTA", "Needs multi-agent inbox + Shopify sync"],
    },
    {
      id: 1002,
      stageId: 11,
      name: "Diya Iyer",
      company: "Veda Skincare",
      contact_number: "+91 98204 •••19",
      channel: "instagram",
      unread: 1,
      tags: [TAGS.wholesale],
      last_message: { type: "instagram_reel", text: "Replied to your product reel", time: "18m ago" },
      follow_up_time: "Tomorrow, 11:00 AM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[3],
      notes: ["Asked about Instagram DM automation + catalog orders"],
    },
    {
      id: 1003,
      stageId: 11,
      name: "Kabir Malhotra",
      company: "UrbanBite Foods",
      contact_number: "+91 99102 •••88",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.pricing],
      last_message: { type: "document", text: "Catalog_Requirements_2026.pdf", time: "42m ago" },
      follow_up_time: null,
      follow_up_status: "none",
      assigned_user: null,
      notes: ["Uploaded store branch list (14 outlets)"],
    },
    {
      id: 1004,
      stageId: 11,
      name: "Ananya Bose",
      company: "FinEdge Advisory",
      contact_number: "+91 98300 •••51",
      channel: "messenger",
      unread: 3,
      tags: [TAGS.vip, TAGS.hot],
      last_message: { type: "audio", text: "Audio (0:34)", time: "1h ago" },
      follow_up_time: "Overdue · 2:00 PM",
      follow_up_status: "overdue",
      assigned_user: TEAM[0],
      notes: ["Requested enterprise SLA terms and Meta API verification timeline"],
    },
    {
      id: 1005,
      stageId: 11,
      name: "Vihaan Kulkarni",
      company: "Apex Motors",
      contact_number: "+91 97654 •••11",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.demo],
      last_message: { type: "text", text: "Shared our test WABA number for sandbox check", time: "3h ago" },
      follow_up_time: "13 Dec, 10:30 AM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[2],
      notes: ["Evaluating CRM webhook sync"],
    },

    // Stage 12: Auto follow up
    {
      id: 1006,
      stageId: 12,
      name: "Isha Nair",
      company: "Bloom Dental",
      contact_number: "+91 98451 •••63",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.demo],
      last_message: { type: "template", text: "Template: Appointment reminder sequence step 2", time: "25m ago" },
      follow_up_time: "Today, 6:00 PM",
      follow_up_status: "due",
      assigned_user: TEAM[2],
      notes: ["Sequence auto-enrolled after missed call"],
    },
    {
      id: 1007,
      stageId: 12,
      name: "Reyansh Gupta",
      company: "Zenith Logistics",
      contact_number: "+91 98182 •••07",
      channel: "whatsapp",
      unread: 1,
      tags: [TAGS.pricing, TAGS.hot],
      last_message: { type: "text", text: "How many broadcast templates are included?", time: "1h ago" },
      follow_up_time: "Today, 5:15 PM",
      follow_up_status: "due",
      assigned_user: TEAM[1],
      notes: ["Needs high-volume utility notification pricing"],
    },
    {
      id: 1008,
      stageId: 12,
      name: "Myra Kapoor",
      company: "Studio M",
      contact_number: "+91 98991 •••30",
      channel: "instagram",
      unread: 0,
      tags: [],
      last_message: { type: "image", text: "Photo: Pricing brochure", time: "4h ago" },
      follow_up_time: null,
      follow_up_status: "none",
      assigned_user: TEAM[3],
      notes: ["Waiting on brochure review"],
    },

    // Stage 13: Follow up
    {
      id: 1009,
      stageId: 13,
      name: "Arnav Reddy",
      company: "MedPlus Care",
      contact_number: "+91 98490 •••74",
      channel: "whatsapp",
      unread: 2,
      tags: [TAGS.vip, TAGS.pricing],
      last_message: { type: "text", text: "Finance approved PO, send revised GST invoice", time: "12m ago" },
      follow_up_time: "Overdue · 1:30 PM",
      follow_up_status: "overdue",
      assigned_user: TEAM[0],
      notes: ["Annual 40-seat contract ready for invoice", "Asked for call confirmation"],
    },
    {
      id: 1010,
      stageId: 13,
      name: "Saanvi Joshi",
      company: "Crafted Homes",
      contact_number: "+91 98220 •••95",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.demo],
      last_message: { type: "order", text: "New Order Received (#ES-4092)", time: "2h ago" },
      follow_up_time: "Tomorrow, 3:00 PM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[2],
      notes: ["Trial kit ordered via WhatsApp catalog"],
    },
    {
      id: 1011,
      stageId: 13,
      name: "Dhruv Menon",
      company: "NextGen EdTech",
      contact_number: "+91 97401 •••18",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.renewal],
      last_message: { type: "text", text: "Team wants Superbot escalation flow demo", time: "5h ago" },
      follow_up_time: "14 Dec, 12:00 PM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[3],
      notes: ["Upgrade from Growth to Scale plan"],
    },

    // Stage 14: Interested
    {
      id: 1012,
      stageId: 14,
      name: "Kiara Desai",
      company: "Luxe Jewels",
      contact_number: "+91 98250 •••66",
      channel: "instagram",
      unread: 1,
      tags: [TAGS.vip, TAGS.hot],
      last_message: { type: "text", text: "Loved the catalog checkout demo! What's next?", time: "9m ago" },
      follow_up_time: "Today, 4:45 PM",
      follow_up_status: "due",
      assigned_user: TEAM[1],
      notes: ["High-intent D2C account, 12k monthly conversations"],
    },
    {
      id: 1013,
      stageId: 14,
      name: "Ishaan Sinha",
      company: "CloudKart",
      contact_number: "+91 99001 •••54",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.wholesale, TAGS.pricing],
      last_message: { type: "document", text: "Signed_NDA_CloudKart.pdf", time: "1d ago" },
      follow_up_time: "Tomorrow, 10:00 AM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[0],
      notes: ["Security review complete"],
    },

    // Stage 15: Closed
    {
      id: 1014,
      stageId: 15,
      name: "Navya Patil",
      company: "GreenLeaf Organics",
      contact_number: "+91 98802 •••29",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.renewal],
      last_message: { type: "text", text: "Payment link completed via UPI", time: "1d ago" },
      follow_up_time: null,
      follow_up_status: "none",
      assigned_user: TEAM[2],
      notes: ["Onboarding call scheduled for Monday"],
    },

    // Stage 16: Sold
    {
      id: 1015,
      stageId: 16,
      name: "Rudra Chatterjee",
      company: "Pulse Diagnostics",
      contact_number: "+91 98311 •••03",
      channel: "whatsapp",
      unread: 0,
      tags: [TAGS.vip, TAGS.renewal],
      last_message: { type: "text", text: "Live on WhatsApp & Voice! Thanks team", time: "3h ago" },
      follow_up_time: "20 Dec, 11:00 AM",
      follow_up_status: "upcoming",
      assigned_user: TEAM[1],
      notes: ["30-day QBR scheduled"],
    },
    {
      id: 1016,
      stageId: 16,
      name: "Tara Ghosh",
      company: "Aura Wellness",
      contact_number: "+91 98740 •••77",
      channel: "instagram",
      unread: 0,
      tags: [TAGS.demo],
      last_message: { type: "text", text: "Connected 3 Instagram handles successfully", time: "2d ago" },
      follow_up_time: null,
      follow_up_status: "none",
      assigned_user: TEAM[3],
      notes: ["Annual plan active"],
    },
  ];

  // Extra paginated cards for simulated infinite scroll / "Load more"
  const EXTRA_CARDS = {
    11: [
      {
        id: 1101,
        stageId: 11,
        name: "Veer Saxena",
        company: "Metro Travels",
        contact_number: "+91 98119 •••12",
        channel: "whatsapp",
        unread: 0,
        tags: [TAGS.demo],
        last_message: { type: "text", text: "Need WhatsApp booking confirmations", time: "6h ago" },
        follow_up_time: null,
        follow_up_status: "none",
        assigned_user: TEAM[3],
        notes: ["Loaded via stage infinite scroll"],
      },
      {
        id: 1102,
        stageId: 11,
        name: "Zoya Khan",
        company: "Velvet Atelier",
        contact_number: "+91 98201 •••45",
        channel: "instagram",
        unread: 1,
        tags: [TAGS.hot],
        last_message: { type: "text", text: "Interested in Click-to-WhatsApp ads sync", time: "7h ago" },
        follow_up_time: "Tomorrow, 2:30 PM",
        follow_up_status: "upcoming",
        assigned_user: TEAM[2],
        notes: ["Loaded via stage infinite scroll"],
      },
    ],
    16: [
      {
        id: 1601,
        stageId: 16,
        name: "Shaurya Bhat",
        company: "Peak Fitness",
        contact_number: "+91 99801 •••90",
        channel: "whatsapp",
        unread: 0,
        tags: [TAGS.renewal],
        last_message: { type: "text", text: "Renewed for 12 months", time: "4d ago" },
        follow_up_time: null,
        follow_up_status: "none",
        assigned_user: TEAM[0],
        notes: ["Loaded via stage infinite scroll"],
      },
    ],
  };

  function getParams() {
    const q = new URLSearchParams(location.search);
    return {
      theme: q.get("theme") === "dark" ? "dark" : "light",
      state: q.get("state") || "populated",
      journeyId: Number(q.get("id")) || 1,
    };
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function getBoardForState(stateName, journeyId) {
    const effectiveId = stateName === "no-stages" ? 3 : journeyId || 1;
    const journey = clone(JOURNEYS.find((j) => j.id === effectiveId) || JOURNEYS[0]);
    const leads = clone(LEADS);

    if (stateName === "no-stages") {
      journey.stages = [];
      return { journey, journeys: clone(JOURNEYS), team: clone(TEAM), tags: clone(Object.values(TAGS)), columns: [], state: stateName };
    }

    const columns = journey.stages.map((stg) => {
      let cards = leads.filter((l) => l.stageId === stg.id);
      if (journey.id === 2 && cards.length === 0) {
        const pool = leads.slice(0, 6);
        const mapByStage = { 21: pool.slice(0, 2), 22: pool.slice(2, 4), 23: pool.slice(4, 5), 24: pool.slice(5, 6) };
        cards = (mapByStage[stg.id] || []).map((cd) => ({ ...cd, id: cd.id + 5000, stageId: stg.id }));
      }
      if (stateName === "empty-stage" && (stg.id === 12 || stg.id === 14 || stg.id === 15)) {
        cards = [];
        stg.total = 0;
        stg.hasMore = false;
      }
      return {
        ...stg,
        cards,
        extraCards: clone(EXTRA_CARDS[stg.id] || []),
      };
    });

    return {
      journey,
      journeys: clone(JOURNEYS),
      team: clone(TEAM),
      tags: clone(Object.values(TAGS)),
      columns,
      state: stateName,
    };
  }

  window.JOURNEY_DATA = {
    TEAM,
    TAGS,
    JOURNEYS,
    getParams,
    getBoardForState,
  };
})();
