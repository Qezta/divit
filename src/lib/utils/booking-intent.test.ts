import { describe, expect, it } from "vitest";

import { mentionsBooking, wantsToBook } from "./booking-intent";

describe("wantsToBook", () => {
  it.each([
    "Can I book a call with Divit?",
    "How do I schedule a meeting?",
    "I want to talk to Divit",
    "Is he open to hiring?",
    "We are hiring an ML engineer",
    "What's his availability next week?",
    "How can I reach him?",
    "Could we set up a quick chat?",
    "I would like to get in touch",
    "Is Divit available for freelance work?",
  ])("detects booking intent: %s", (text) => {
    expect(wantsToBook(text)).toBe(true);
  });

  it.each([
    "Tell me about Divit's projects.",
    "What skills does he have?",
    "What is HybridTransformer-MFIF?",
    "Tell me about his experience with Nix.",
    "Does he know Haskell?",
  ])("ignores unrelated questions: %s", (text) => {
    expect(wantsToBook(text)).toBe(false);
  });
});

describe("mentionsBooking", () => {
  it("detects a reply that suggests booking", () => {
    expect(
      mentionsBooking("You can book a call with him using the button below."),
    ).toBe(true);
  });

  it("ignores replies about other bookings", () => {
    expect(mentionsBooking("He built a booking system for hotels.")).toBe(
      false,
    );
  });
});
