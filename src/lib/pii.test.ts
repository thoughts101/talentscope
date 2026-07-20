import { describe, expect, it } from "vitest";
import { redactResume } from "./pii";

describe("redactResume", () => {
  it("redacts a clear name line and repeated occurrences", () => {
    const input = `Jane Smith
jane.smith@example.com | (555) 123-4567

EXPERIENCE
Led a team of 5 engineers at Acme Corp.

References available. — Jane Smith`;

    const out = redactResume(input);
    expect(out).not.toContain("Jane Smith");
    expect(out.match(/\[CANDIDATE\]/g)?.length).toBe(2);
  });

  it("replaces gendered pronouns and preserves case", () => {
    const input = "She led the project. Her metrics were strong. HE later confirmed HIS numbers.";
    const out = redactResume(input);
    expect(out).toBe("They led the project. Their metrics were strong. THEY later confirmed THEIR numbers.");
  });

  it("strips common honorifics", () => {
    const input = "Mr. John Doe worked with Ms. Lee and Dr. Patel.";
    const out = redactResume(input);
    expect(out).not.toMatch(/\bMr\.|\bMs\./);
  });

  it("redacts base64-looking blobs", () => {
    const blob = "A".repeat(120);
    const input = `Profile photo: data:image/png;base64,${blob}`;
    const out = redactResume(input);
    expect(out).not.toContain(blob);
    expect(out).toContain("[REDACTED_BINARY]");
  });

  it("does not mangle body text when no clear name line is present", () => {
    const input = `SOFTWARE ENGINEER

contact@example.com
Built scalable systems using distributed architecture. Managed on-call rotations.`;

    const out = redactResume(input);
    expect(out).not.toContain("[CANDIDATE]");
    expect(out).toContain("Built scalable systems using distributed architecture.");
  });

  it("does not false-positive on a two-word job title as a name", () => {
    const input = `Senior Engineer
alex@example.com`;
    const out = redactResume(input);
    expect(out).not.toContain("[CANDIDATE]");
  });
});
