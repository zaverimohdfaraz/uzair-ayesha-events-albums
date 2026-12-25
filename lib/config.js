// Edit dates, times and venues here.
export const COUPLE = "Uzair & Ayesha";
export const ROOT = "uzair-ayesha-wedding"; // the one main folder in storage

export const REVEAL_AT = "2027-01-12T20:00:00+05:30";
export const REVEAL_TEXT = "Tuesday, 12th January at 8\u00a0PM";

export const MAX_PHOTO = 15 * 1024 * 1024;
export const MAX_VIDEO = 50 * 1024 * 1024;
export const MAX_TOTAL = 9 * 1024 ** 3; // stays under R2's free 10 GB

// Listed in the order they happen.
export const EVENTS = {
  dhamaal: { title: "Dhamaal Night", date: "2027-01-03", day: "3", when: "Sunday, 3rd January", venue: "" },
  haldi: { title: "Haldi", date: "2027-01-04", day: "4", when: "Monday, 4th January", venue: "" },
  nikah: { title: "Nikah", date: "2027-01-08", day: "8", when: "Friday, 8th January · 8 PM", venue: "Hotel Regal Palace, Girgaon" },
  walima: { title: "Walima", date: "2027-01-10", day: "10", when: "Sunday, 10th January · 9 PM", venue: "Richardson & Cruddas Ground, Byculla" },
};

export const opensAt = (e) => Date.parse(`${e.date}T00:00:00+05:30`);
export const PROMISE = "All the photos and videos that you and everyone else upload will be visible here";
export const isRevealed = () => Date.now() >= Date.parse(REVEAL_AT);
