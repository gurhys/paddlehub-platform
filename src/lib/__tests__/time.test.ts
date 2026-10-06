import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatTime, parseTime } from "../time";

describe("formatTime", () => {
  it("formats sub-minute times", () => {
    assert.equal(formatTime(38.21), "38.21");
    assert.equal(formatTime(5), "5.00");
  });

  it("formats minutes and hours", () => {
    assert.equal(formatTime(102.35), "1:42.35");
    assert.equal(formatTime(3723.4), "1:02:03.40");
  });

  it("rounds to the hundredth without drift", () => {
    assert.equal(formatTime(59.999), "1:00.00");
    assert.equal(formatTime(0.1 + 0.2), "0.30");
  });

  it("rejects invalid times", () => {
    assert.throws(() => formatTime(-1), RangeError);
    assert.throws(() => formatTime(Number.NaN), RangeError);
  });
});

describe("parseTime", () => {
  it("parses common formats", () => {
    assert.equal(parseTime("42.1"), 42.1);
    assert.equal(parseTime("1:42.35"), 102.35);
    assert.equal(parseTime(" 1:02:03.4 "), 3723.4);
    assert.equal(parseTime("95"), 95);
  });

  it("round-trips with formatTime", () => {
    for (const t of [38.21, 102.35, 3723.4, 240]) {
      assert.equal(parseTime(formatTime(t)), t);
    }
  });

  it("rejects malformed input", () => {
    for (const bad of ["", "abc", "1:75.00", "1:60:00", "1.2.3", "-5"]) {
      assert.equal(parseTime(bad), null, `expected null for "${bad}"`);
    }
  });
});
