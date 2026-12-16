// Shapes shared by the web app and the Workers API.

export type SyllabusItem = { title: string; summary: string };
export type Faq = { q: string; a: string };

export type PublicCourse = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  outcomes: string[];
  syllabus: SyllabusItem[];
  faqs: Faq[];
  coverImageUrl: string | null;
  pricePaise: number;
  priceIncludesGst: boolean;
  recordingAccessDays: number;
  batch: {
    id: string | null;
    startsAt: string;
    enrolmentClosesAt: string;
    seatLimit: number;
    seatsLeft: number | null;
    status: "draft" | "open" | "closed" | "completed";
  };
  liveSession: {
    title: string;
    scheduledStart: string;
    durationMinutes: number;
  };
};

export type Role = "student" | "moderator" | "owner";

export type AdminCourseInput = {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  outcomes: string[];
  syllabus: SyllabusItem[];
  faqs: Faq[];
  coverImageUrl: string | null;
  pricePaise: number;
  priceIncludesGst: boolean;
  recordingAccessDays: number;
  status: "draft" | "published";
  // The batch starts when its one live session starts.
  batch: {
    enrolmentClosesAt: string;
    seatLimit: number;
    status: "draft" | "open" | "closed" | "completed";
  };
  liveSession: {
    title: string;
    scheduledStart: string;
    durationMinutes: number;
  };
};
