// Career path shown under the hero, taken from the public CV. Bar widths are proportional to `months`.

export type Employer = {
  id: string;
  name: string;
  url?: string;
  role: string;
  location: string;
  period: string;
  /** Year printed under the start of the bar (only on segments wide enough to hold it). */
  startYear?: string;
  months: number;
  summary: string;
  tech: string[];
  /** The employer this site is about. */
  featured?: boolean;
};

export type Team = { name: string; period: string; months: number; tone: string };

export const employers: Employer[] = [
  {
    id: "uav",
    name: "UAV Systems",
    role: "Software Engineer",
    location: "Izhevsk",
    period: "Aug 2014 – Aug 2016",
    startYear: "2014",
    months: 24,
    summary: "Real-time control and monitoring software for unmanned aircraft, including recovery of a lost aircraft without GPS.",
    tech: ["C/C++", "Qt", "UDP"],
  },
  {
    id: "veeam",
    name: "Veeam",
    url: "https://www.veeam.com/",
    role: "Software Engineer",
    location: "Saint Petersburg",
    period: "Oct 2016 – Feb 2017",
    months: 4,
    summary: "Backup and recovery software: merged two internal code-generation tools for data models into one.",
    tech: ["C#", "SQL Server"],
  },
  {
    id: "kontur",
    name: "Kontur",
    url: "https://kontur-inc.com/",
    role: "Software Engineer → Team Lead → Senior Software Engineer",
    location: "Izhevsk",
    period: "Mar 2017 – Oct 2020",
    startYear: "2017",
    months: 43,
    summary: "Electronic document exchange: a retail integration for about 20K stores, a platform that replaced 160 custom applications, a resilient worker for failed and postponed tasks.",
    tech: ["C#", "Kafka", "Cassandra"],
  },
  {
    id: "ozon",
    name: "Ozon",
    url: "https://www.ozon.ru/",
    role: "Software Engineer",
    location: "Moscow",
    period: "Oct 2020 – Apr 2021",
    months: 6,
    summary: "E-commerce marketplace: business logic for a new warehouse management system, generated test tooling, Kafka pipeline scaling.",
    tech: [".NET Core", "Kafka", "gRPC"],
  },
  {
    id: "miro",
    name: "Miro",
    url: "https://miro.com/",
    role: "Senior Software Engineer",
    location: "Berlin",
    period: "Apr 2021 – present",
    startYear: "2021",
    months: 68,
    summary: "Collaborative workspace: backend for canvas content and user-generated data.",
    tech: ["Kotlin", "Java", "Aerospike", "AWS"],
    featured: true,
  },
];

export const teams: Team[] = [
  { name: "Canvas Core", period: "2021", months: 6, tone: "violet" },
  { name: "Canvas Engine", period: "2021 – 2023", months: 26, tone: "sky" },
  { name: "Transport Layer", period: "2023 – 2024", months: 2, tone: "ink" },
  { name: "Collaboration Storage", period: "2024 → now", months: 34, tone: "teal" },
];

/** Order of the employer chapters on the page: latest first, like a CV. */
export const siteOrder = ["miro", "ozon", "kontur", "veeam", "uav"];

export function duration(months: number): string {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years ? `${years} yr${years > 1 ? "s" : ""}` : "", rest ? `${rest} mo${rest > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ");
}
