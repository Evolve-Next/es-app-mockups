/* Round 2 sample flow (C, card with exits). Invented business ("Kaveri Living", a home-goods D2C brand), no real
   customer data, nothing festive.

   Step: { id, type, title, x, y, start, end, sends, captures, uses, skipped, outs }
     x, y = the step's top-left corner, as React Flow stores it
     outs = the step's exits, left to right: { label, to, tone, skipped }
       tone: "yes" | "no" for condition and working-hours branches (green / rose), else the exit's place sets its colour
       skipped: this one branch is skipped (round 2: a step with several exits skips branches, not the whole step)
     skipped = the whole step is skipped (a step with one exit, or a step with one branch left on)
     end = an ending step (Exit Trigger): gets the End badge
*/
window.FLOW2 = {
  name: "Order help & returns",
  steps: [
    { id: "welcome", type: "Basic Message", title: "Welcome message", x: 640, y: 0, start: true, sends: true,
      outs: [{ to: "hours" }] },
    { id: "hours", type: "Working Hours", title: "Are we open right now? Check the support team's working hours", x: 630, y: 150,
      outs: [{ label: "Open", to: "main_menu", tone: "yes" }, { label: "Closed", to: "closed_msg", tone: "no" }] },
    { id: "closed_msg", type: "Basic Message", title: "We're closed, back at 10 am", x: 1800, y: 310, sends: true,
      outs: [{ to: "bye" }] },
    { id: "main_menu", type: "Button Response", title: "How can we help you today?", x: 630, y: 310, sends: true,
      outs: [
        { label: "Track my order", to: "ask_order" },
        { label: "Returns and exchanges", to: "return_menu" },
        { label: "Something else", to: "topics" },
      ] },
    { id: "ask_order", type: "Text Response", title: "Ask for the order number", x: 40, y: 500, sends: true,
      captures: ["order_id"], outs: [{ to: "lookup" }] },
    { id: "lookup", type: "Shopify Order Details", title: "Look up the order in Shopify", x: 40, y: 700,
      uses: ["order_id"], captures: ["order_status", "delivery_date"], outs: [{ to: "order_found" }] },
    { id: "order_found", type: "If and Else Condition", title: "Order found?", x: 40, y: 880,
      outs: [{ label: "Yes", to: "status_msg", tone: "yes" }, { label: "No", to: "not_found", tone: "no" }] },
    { id: "status_msg", type: "Basic Message", title: "Share the order status and expected delivery date", x: -170, y: 1060, sends: true,
      uses: ["order_status", "delivery_date"], outs: [{ to: "csat" }] },
    { id: "not_found", type: "Basic Message", title: "Order not found", x: 110, y: 1060, sends: true,
      outs: [{ to: "handover" }] },
    { id: "return_menu", type: "List Response", title: "Why would you like to return it?", x: 470, y: 500, sends: true,
      captures: ["return_reason"],
      outs: [
        { label: "Wrong size", to: "tag_return" },
        { label: "Damaged on arrival", to: "photo_ask" },
        { label: "Changed my mind", to: "tag_return" },
        { label: "Arrived late", to: "handover" },
        { label: "Not as described in the photos on the website", to: "photo_ask" },
        { label: "Something else", to: "handover" },
      ] },
    { id: "tag_return", type: "Tag Assignment", title: "Tag: return request", x: 370, y: 700, skipped: true,
      outs: [{ to: "note_return" }] },
    { id: "note_return", type: "Notes and Follow Up", title: "Follow-up note for the returns team", x: 370, y: 880, skipped: true,
      uses: ["return_reason"], outs: [{ to: "handover" }] },
    { id: "photo_ask", type: "Text Response", title: "Ask for a photo of the damage", x: 650, y: 700, sends: true,
      captures: ["damage_photo"], outs: [{ to: "handover" }] },
    { id: "topics", type: "List Response", title: "What's it about?", x: 900, y: 500, sends: true,
      outs: [
        { label: "Delivery charges", to: "faq_reply" },
        { label: "Cash on delivery", to: "faq_reply" },
        { label: "Bulk or corporate orders", to: "handover" },
        { label: "Care instructions for wooden furniture", to: "faq_reply" },
        { label: "Warranty", to: "faq_reply" },
        { label: "Store locations", to: "stores_msg" },
        { label: "Gift cards", to: "gift_msg", skipped: true },
        { label: "Assembly service", to: "faq_reply" },
        { label: "Payment failed but money was deducted", to: "handover" },
        { label: "Talk to a person", to: "handover" },
      ] },
    { id: "faq_reply", type: "Basic Message", title: "Send the answer from the FAQ", x: 930, y: 700, sends: true,
      outs: [{ to: "csat" }] },
    { id: "stores_msg", type: "Basic Message", title: "Our stores in Pune and Bengaluru", x: 1200, y: 700, sends: true,
      outs: [{ to: "csat" }] },
    { id: "gift_msg", type: "Basic Message", title: "Gift card balance and how to use it", x: 1470, y: 700, sends: true,
      outs: [{ to: "csat" }] },
    { id: "handover", type: "Human Handover", title: "Hand over to the support team", x: 640, y: 1060,
      outs: [{ to: "csat" }] },
    { id: "csat", type: "CSAT Rating", title: "Rate your chat", x: 640, y: 1230, sends: true,
      outs: [{ to: "bye" }] },
    { id: "bye", type: "Exit Trigger", title: "End the chat", x: 1250, y: 1400, end: true, noDuplicate: true, outs: [] },
  ],
};
