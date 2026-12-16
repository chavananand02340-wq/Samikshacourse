import { useEffect, useState } from "react";
import seed from "../../../shared/course-seed.json";
import type { Faq, PublicCourse } from "../../../shared/types";

export type { Faq, PublicCourse };

// Used when the API is not reachable at build time, so the site always builds.
export function seedCourse(): PublicCourse {
  const { course: c, batch: b, liveSession: s } = seed;
  return {
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    outcomes: c.outcomes,
    syllabus: c.syllabus,
    faqs: c.faqs,
    coverImageUrl: null,
    pricePaise: c.pricePaise,
    priceIncludesGst: c.priceIncludesGst,
    recordingAccessDays: c.recordingAccessDays,
    batch: {
      id: null,
      startsAt: s.scheduledStart,
      enrolmentClosesAt: b.enrolmentClosesAt,
      seatLimit: b.seatLimit,
      seatsLeft: null,
      status: b.status as PublicCourse["batch"]["status"],
    },
    liveSession: { title: s.title, scheduledStart: s.scheduledStart, durationMinutes: s.durationMinutes },
  };
}

// Build-time loader for prerendered pages. Set ACADEMY_API_URL when building
// so the static pages carry the latest course details from the admin form.
export async function loadCourseForPrerender(): Promise<PublicCourse> {
  const base = typeof process !== "undefined" ? process.env.ACADEMY_API_URL : undefined;
  if (base) {
    try {
      const res = await fetch(`${base.replace(/\/$/, "")}/api/public/course`);
      if (res.ok) return (await res.json()) as PublicCourse;
      console.warn(`[prerender] course API returned ${res.status}; using seed content`);
    } catch (err) {
      console.warn("[prerender] course API unreachable; using seed content", err);
    }
  }
  return seedCourse();
}

// After the static page loads, refresh the fields that change (price, date, seats).
export function useLiveCourse(initial: PublicCourse): PublicCourse {
  const [course, setCourse] = useState(initial);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/course")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && !cancelled) setCourse(data as PublicCourse);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return course;
}

export function enrolmentState(course: PublicCourse, now = Date.now()): "open" | "full" | "closed" | "upcoming" {
  const b = course.batch;
  if (b.status === "draft") return "upcoming";
  if (b.status !== "open" || now > new Date(b.enrolmentClosesAt).getTime()) return "closed";
  if (b.seatsLeft !== null && b.seatsLeft <= 0) return "full";
  return "open";
}
