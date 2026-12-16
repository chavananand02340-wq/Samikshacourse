import assert from "node:assert/strict";
import { test } from "node:test";
import { adminCourseSchema } from "../src/lib/course.ts";

const valid = {
  slug: "vedic-astrology-foundations",
  title: "Foundations of Vedic Astrology",
  subtitle: "A one-day live intensive",
  description: "Description",
  outcomes: ["Read a chart"],
  syllabus: [{ title: "Houses", summary: "The twelve houses" }],
  faqs: [{ q: "Prior knowledge?", a: "None needed." }],
  coverImageUrl: null,
  pricePaise: 499900,
  priceIncludesGst: true,
  recordingAccessDays: 30,
  status: "published",
  batch: { enrolmentClosesAt: "2027-02-13T18:30:00.000Z", seatLimit: 100, status: "open" },
  liveSession: { title: "Live intensive", scheduledStart: "2027-02-14T04:30:00.000Z", durationMinutes: 300 },
};

test("accepts a valid course", () => {
  assert.equal(adminCourseSchema.safeParse(valid).success, true);
});

test("rejects enrolment closing after the class starts", () => {
  const r = adminCourseSchema.safeParse({ ...valid, batch: { ...valid.batch, enrolmentClosesAt: "2027-02-15T00:00:00.000Z" } });
  assert.equal(r.success, false);
  assert.equal(r.error!.issues[0].path.join("."), "batch.enrolmentClosesAt");
});

test("rejects a bad slug, fractional paise and a non-https cover", () => {
  for (const patch of [{ slug: "Bad Slug" }, { pricePaise: 10.5 }, { coverImageUrl: "http://x.test/a.jpg" }]) {
    assert.equal(adminCourseSchema.safeParse({ ...valid, ...patch }).success, false, JSON.stringify(patch));
  }
});

test("ignores unknown fields such as a role", () => {
  const r = adminCourseSchema.safeParse({ ...valid, role: "owner" });
  assert.equal(r.success, true);
  assert.equal("role" in r.data!, false);
});
