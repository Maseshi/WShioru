import { describe, expect, it } from "bun:test";
import { getConversationPage } from "../source/pages/Dashboard/ConversationList";

describe("conversation search and pagination", () => {
  const conversations = Array.from({ length: 45 }, (_, i) => ({
    prompts: [`question ${i}`],
    replies: [`reply ${i}`],
  }));

  it("keeps original indexes when searching prompts and replies", () => {
    expect(
      getConversationPage(conversations, "QUESTION 21", 1).entries[0].index,
    ).toBe(21);
    expect(
      getConversationPage(conversations, "reply 42", 1).entries[0].index,
    ).toBe(42);
  });

  it("paginates and clamps the current page after results shrink", () => {
    const second = getConversationPage(conversations, "", 2);
    expect(second.entries).toHaveLength(20);
    expect(second.entries[0].index).toBe(20);
    expect(second.totalPages).toBe(3);
    const filtered = getConversationPage(conversations, "question 42", 3);
    expect(filtered.currentPage).toBe(1);
    expect(filtered.total).toBe(1);
    expect(
      getConversationPage(conversations, "no match", 1).entries,
    ).toHaveLength(0);
  });
});
