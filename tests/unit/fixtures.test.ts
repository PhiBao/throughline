import { describe, expect, it } from "vitest";
import { ClientSchema } from "../../lib/schemas";
import { allMemories, clients } from "../../lib/data/fixtures";

const normalise = (value: string) => value.replace(/\s+/g, " ").trim();

describe("synthetic client fixtures", () => {
  it("validates every client against the schema", () => {
    for (const client of clients) {
      expect(() => ClientSchema.parse(client)).not.toThrow();
    }
  });

  it("has three clients and at least nine meetings", () => {
    expect(clients).toHaveLength(3);
    const meetings = clients.flatMap((client) => client.meetings);
    expect(meetings.length).toBeGreaterThanOrEqual(9);
  });

  it("has at least forty memories", () => {
    expect(allMemories().length).toBeGreaterThanOrEqual(40);
  });

  it("attributes every memory to a meeting and an exact quote from its notes", () => {
    for (const client of clients) {
      for (const meeting of client.meetings) {
        const notes = normalise(meeting.notes);
        for (const memory of meeting.memories) {
          expect(memory.quote.length).toBeGreaterThan(4);
          expect(notes).toContain(normalise(memory.quote));
        }
      }
    }
  });

  it("has a document and a next meeting for every client", () => {
    for (const client of clients) {
      expect(client.documents.length).toBeGreaterThanOrEqual(1);
      expect(client.nextMeeting.purpose.length).toBeGreaterThan(4);
    }
  });
});
