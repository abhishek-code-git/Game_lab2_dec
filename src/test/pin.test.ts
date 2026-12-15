import { describe, expect, it } from "vitest";
import { isValidAdultPin } from "@/lib/pin";

describe("adult PIN", () => {
  it("accepts exactly four digits", () => {
    expect(isValidAdultPin("1234")).toBe(true);
    expect(isValidAdultPin("123")).toBe(false);
    expect(isValidAdultPin("12a4")).toBe(false);
  });
});
