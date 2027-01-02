/* Sample flow for the chat-flow step mockups. Invented business ("Kaveri Living", a home-goods D2C brand),
   no real customer data, nothing festive.

   Step: { id, type, title, x, y, start, outs: [{ label, to }], sends, captures: [], uses: [], skipped, via }
     x = centre of the step, y = its top (flow coordinates, top-down layout)
     outs = the step's exits, left to right (buttons, condition branches, or one plain exit). to: null = no line yet
     sends = the step sends the customer something, so it has a Preview
     captures = variables the step saves the customer's reply into; uses = variables its message reads
     skipped = turned off with "Skip step"; via = the exit a skipped step carries on through (index, default 0)
*/
window.FLOW = {
  name: "Order help & returns",
  steps: [
    { id: "welcome", type: "Basic Message", title: "Welcome message", x: 640, y: 0, start: true, sends: true,
      outs: [{ to: "hours" }] },
    { id: "hours", type: "Working Hours", title: "Are we open right now? Check the support team's working hours", x: 640, y: 120,
      outs: [{ label: "Open", to: "help_menu" }, { label: "Closed", to: "closed_msg" }] },
    { id: "closed_msg", type: "Basic Message", title: "We're closed, back at 10 am", x: 1080, y: 250, sends: true,
      outs: [{ to: "bye" }] },
    { id: "help_menu", type: "Button Response", title: "How can we help you today?", x: 640, y: 250, sends: true,
      outs: [
        { label: "Track my order", to: "ask_order" },
        { label: "Return or exchange", to: "return_reason" },
        { label: "Talk to us", to: "ask_topic" },
      ] },
    { id: "ask_order", type: "Text Response", title: "Ask for the order number", x: 250, y: 400, sends: true,
      captures: ["order_id"], outs: [{ to: "lookup" }] },
    { id: "lookup", type: "Shopify Order Details", title: "Look up the order in Shopify", x: 250, y: 520,
      uses: ["order_id"], captures: ["order_status", "delivery_date"], outs: [{ to: "order_found" }] },
    { id: "order_found", type: "If and Else Condition", title: "Order found?", x: 250, y: 640,
      outs: [{ label: "Yes", to: "status_msg" }, { label: "No", to: "not_found" }] },
    { id: "status_msg", type: "Basic Message", title: "Share the order status and expected delivery date", x: 90, y: 780, sends: true,
      uses: ["order_status", "delivery_date"], outs: [{ to: "csat" }] },
    { id: "not_found", type: "Basic Message", title: "Order not found", x: 410, y: 780, sends: true,
      outs: [{ to: "handover" }] },
    { id: "return_reason", type: "List Response", title: "Why would you like to return it?", x: 640, y: 400, sends: true,
      captures: ["return_reason"], outs: [{ to: "tag_return" }] },
    { id: "tag_return", type: "Tag Assignment", title: "Tag: return request", x: 640, y: 520, skipped: true,
      outs: [{ to: "note_return" }] },
    { id: "note_return", type: "Notes and Follow Up", title: "Follow-up note for the returns team", x: 640, y: 640, skipped: true,
      uses: ["return_reason"], outs: [{ to: "handover" }] },
    { id: "ask_topic", type: "Text Response", title: "Ask what it's about", x: 1000, y: 400, sends: true,
      captures: ["topic"], outs: [{ to: "handover" }] },
    { id: "handover", type: "Human Handover", title: "Hand over to the support team", x: 760, y: 780,
      outs: [{ to: "csat" }] },
    { id: "csat", type: "CSAT Rating", title: "Rate your chat", x: 420, y: 920, sends: true,
      outs: [{ to: null }] },
    { id: "bye", type: "Exit Trigger", title: "End the chat", x: 1320, y: 400, noDuplicate: true, outs: [] },
  ],
};
// "Rate your chat" has no next step: skipping it ends the chat where it is. "End the chat" (Exit Trigger) has no exit at all.
