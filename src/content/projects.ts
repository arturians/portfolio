// Public content only. Nothing from private/ may be copied here without sanitising:
// no ticket keys, money, incident counts, customer or colleague names, hostnames or codenames.

export type Beat = { label: string; text: string };

export type Project = {
  id: string;
  chapter: string;
  period: string;
  title: string;
  beats: [Beat, Beat, Beat];
  tech: string[];
  /** Scroll distance of the scene in viewport heights; longer for scenes with many moving steps. */
  length?: number;
};

/** A group of scenes inside one employer (see career.ts for the employers). */
export type Chapter = { id: string; employer: string; period?: string; name: string };

export const chapters: Chapter[] = [
  { id: "canvas", employer: "miro", period: "2021 – 2023", name: "Canvas" },
  { id: "storage", employer: "miro", period: "2024 – 2025", name: "Storage and migration" },
  { id: "resources", employer: "miro", period: "2025 – 2026", name: "Resource platform" },
  { id: "ozon", employer: "ozon", name: "Warehouse system" },
  { id: "kontur", employer: "kontur", name: "Document exchange" },
  { id: "veeam", employer: "veeam", name: "Internal tooling" },
  { id: "uav", employer: "uav", name: "Flight software" },
];

const DEFAULT_LABELS: [string, string, string] = ["Problem", "What I built", "Result"];

const beats = (first: string, second: string, third: string, labels = DEFAULT_LABELS): [Beat, Beat, Beat] => [
  { label: labels[0], text: first },
  { label: labels[1], text: second },
  { label: labels[2], text: third },
];

// DRAFT wording, pending approval.
export const projects: Project[] = [
  {
    id: "json",
    chapter: "canvas",
    period: "2021",
    title: "One contract for every widget",
    beats: beats(
      "Each widget type had its own typed representation, and backup, version history, templates and the API each converted it their own way.",
      "JSON schemas for every widget type and the converters behind them, so a widget is one validated JSON document everywhere on the backend.",
      "Consumers read one contract instead of one per widget, and malformed data is rejected before it is stored.",
    ),
    tech: ["Java", "JSON Schema"],
  },
  {
    id: "positioning",
    chapter: "canvas",
    period: "2021 – 2023",
    title: "One way to place things on a board",
    beats: beats(
      "Frames, grids, kanban boards and story maps each stored their children's positions in a different format, next to a separate canvas x, y on every item. The two could contradict, so items ended up out of place.",
      "The backend for one shared model: every item has a parent and a position within it, changed only together. The server validates each link and rejects mismatches.",
      "Moving a container is one update and its children follow by construction. The model has since grown to 86 widget types and nested layouts.",
    ),
    tech: ["Java", "PostgreSQL", "JSON Schema"],
  },
  {
    id: "validation",
    chapter: "canvas",
    period: "2023",
    title: "Validation that stopped costing memory",
    beats: beats(
      "Updating many widgets at once, a thousand or more in a single operation, was extremely slow for users. Every widget in the batch loaded and parsed its JSON schema again.",
      "Found the bottleneck through memory-dump analysis and profiling, then reworked the validation path to reuse pre-built validation models instead of parsing schemas per write.",
      "Bulk updates stopped dragging: update commands went from 250 ms to 50 ms at p99, validation from about 9 ms to 0.9 ms, and GC activity fell by about 35%. The pipeline handles roughly 10K validations a second per region.",
    ),
    tech: ["Java", "JSON Schema", "profiling"],
    length: 700,
  },
  {
    id: "backup",
    chapter: "canvas",
    period: "2021 – 2026",
    title: "Backups that restore",
    beats: beats(
      "Board backups could fail to upload or come back incomplete: items restored before the things they depend on, oversized archives, links to deleted content.",
      "A versioned migration pipeline so old archives keep loading as the data model evolves, dependency-ordered restore, and better observability of import and export.",
      "Forty archive format versions still restore. I also traced silent file truncation to the infrastructure layer and got it fixed together with SRE.",
    ),
    tech: ["Java", "Kotlin", "S3"],
  },
  {
    id: "snapshots",
    chapter: "storage",
    period: "2023 – 2024",
    title: "Taking the pressure off snapshot storage",
    beats: beats(
      "Snapshot storage in S3 was answering with slow-down errors for two reasons: some key prefixes had no dedicated partitions on the AWS side, and every save, which a board being edited does every few seconds, made three separate requests.",
      "AWS repartitioned the storage for us, with dedicated partitions per prefix. I cached the latest version id in the application, which removed the lookup before each save, and later folded the tagging of the previous version into the save request itself.",
      "One request per save instead of three: fewer requests to the store, lower latency and lower cost.",
      ["Problem", "What changed", "Result"],
    ),
    tech: ["Kotlin", "S3"],
    length: 1000,
  },
  {
    id: "keys",
    chapter: "storage",
    period: "2024 – 2025",
    title: "Changing the keys without closing the doors",
    beats: beats(
      "When a customer brought or rotated their own encryption key, a synchronous re-encryption could block their access for five to eight hours.",
      "Asynchronous background re-encryption with persistent state: it works board by board, skips boards in use and returns to them later, and can be paused.",
      "The cutover takes under a minute, for organisations with up to about 400K boards.",
    ),
    tech: ["Kotlin", "S3", "KMS"],
  },
  {
    id: "migration",
    chapter: "storage",
    period: "2024 – 2025",
    title: "Moving an organisation between regions",
    beats: beats(
      "Moving a customer's data to another region was manual and slow: data domains were moved one after another, with hand-offs between many teams.",
      "The user-content side of an automated migration platform where several domains move at the same time. Snapshots and files run on a flow built around S3 replication with persistent per-object state; I then onboarded version history as its own domain.",
      "Domains now migrate in parallel instead of in sequence. The flow has been used in customer migrations of up to 170K boards and about 18M media files.",
    ),
    tech: ["Kotlin", "S3 replication", "DynamoDB", "Temporal"],
    length: 700,
  },
  {
    id: "resources",
    chapter: "resources",
    period: "2025 – 2026",
    title: "Knowing where every file belongs",
    beats: beats(
      "No single record said which file belonged to which board or account. Copy, move and delete each worked it out again, and inserting a template copied every file.",
      "The data model and core storage layer of an Aerospike-backed resource index, its repository layer and lifecycle state machine, and the rollout with partner teams across about 20 client flows.",
      "It serves about 200M boards and billions of file relationships with lookups at p99 under 2 ms, and inserting a template adds index entries instead of copying files.",
    ),
    tech: ["Kotlin", "Aerospike", "S3", "gRPC"],
    length: 700,
  },
  {
    id: "ozon-procedures",
    chapter: "ozon",
    period: "2020 – 2021",
    title: "From shelf to parcel",
    beats: beats(
      "A new warehouse management system had to run the procedures every order depends on: keeping pick shelves stocked, turning customer orders into work, collecting the items and gathering them into parcels.",
      "The business logic for those main procedures: stock replenishment, order placement, item picking, and consolidating picked items into parcels.",
      "Reserve stock tops up the pick shelves, an order becomes picking tasks, a picker collects the items, and each order's items are brought together and packed as one parcel.",
      ["The job", "What I built", "How it flows"],
    ),
    tech: [".NET Core", "PostgreSQL", "Kafka"],
    length: 1000,
  },
  {
    id: "ozon-codegen",
    chapter: "ozon",
    period: "2020 – 2021",
    title: "Mocks generated from the contract",
    beats: beats(
      "Integration tests across the warehouse system mocked gRPC services by hand, repeating the same setup for every call.",
      "A code-generation library, plugged into the build through NuGet, that turns gRPC definitions into a fluent mocking API for each service.",
      "Mocking a call became a few readable lines, and the boilerplate dropped out of integration tests across the system.",
    ),
    tech: [".NET Core", "gRPC", "NuGet"],
  },
  {
    id: "ozon-partition",
    chapter: "ozon",
    period: "2020 – 2021",
    title: "Why adding consumers did not help",
    beats: beats(
      "Under peak load, event processing for the warehouses fell behind, and adding consumers changed nothing.",
      "All warehouses shared a single Kafka partition. One partition is one ordered queue, so only one consumer could ever work on it.",
      "The limit was in the design, not in capacity: scaling out needs events partitioned by warehouse.",
      ["Problem", "What I found", "Why it mattered"],
    ),
    tech: ["Kafka", "PostgreSQL", "Kubernetes"],
  },
  {
    id: "kontur-retail",
    chapter: "kontur",
    period: "2017 – 2018",
    title: "Twenty thousand stores, ten minutes",
    beats: beats(
      "One of the country's largest grocery retailers, about 20K stores spread across the country, had to be connected to the EDI provider and through it to all of its suppliers. The delivery SLO was hard and applied to every single message: ten minutes end to end, with contractual penalties.",
      "I owned the integration end to end: built, tested, launched and extended it, connecting the retailer's systems to the EDI platform through a message queue.",
      "It processed 150–200K messages a day under that ten-minute, per-message limit.",
    ),
    tech: ["C#", "ActiveMQ"],
  },
  {
    id: "kontur-platform",
    chapter: "kontur",
    period: "2017 – 2018",
    title: "One platform instead of 172 applications",
    beats: beats(
      "Each customer integration was its own scheduled application: 172 of them, each deployed and maintained separately.",
      "Drove the move to a shared, configurable platform: found the reusable workflow pieces and implemented parts of it, including one transport layer for FTP, SFTP and email.",
      "160 of the 172 applications moved over, and implementation managers set up a new integration with a manifest instead of a deployment.",
    ),
    tech: ["C#", "FTP / SFTP", "JSON manifests"],
  },
  {
    id: "kontur-scheduler",
    chapter: "kontur",
    period: "2020",
    title: "The worker that runs what failed or had to wait",
    beats: beats(
      "Async tasks fail or get postponed all the time, and one long-running worker is responsible for running them again at the right moment. It kept every task in Cassandra, and during incidents millions of them queue up at once.",
      "A redesign of that worker: tasks arrive on Kafka and wait in a partitioned in-memory index ordered by due time, snapshotted to object storage, with leader election so a standby can rebuild the state from snapshot plus log.",
      "Tasks start within a second of being due, a lost leader is replaced in about a minute, and the worker copes with millions of queued tasks during incidents.",
    ),
    tech: ["C#", "Kafka", "Cassandra", "S3-compatible storage"],
    length: 700,
  },
  {
    id: "veeam-tools",
    chapter: "veeam",
    period: "2016 – 2017",
    title: "Two tools into one",
    beats: beats(
      "Two internal code generators for SQL Server data models had grown side by side and overlapped.",
      "One configurable tool that covers what both did.",
      "Less duplicated tooling and one thing to maintain.",
    ),
    tech: ["C#", "ASP.NET", "SQL Server"],
  },
  {
    id: "uav-ground",
    chapter: "uav",
    period: "2014 – 2016",
    title: "Eyes and hands of the ground crew",
    beats: beats(
      "A ground crew has to see what the aircraft is doing, verify it before take-off, and keep a directional antenna pointed at it.",
      "Real-time control and monitoring software: the primary flight display, pre-flight checks for sensors and subsystems, and automatic control of the tracking antenna.",
      "Validated through hardware integration and flight testing.",
      ["The job", "What I built", "How it was proven"],
    ),
    tech: ["C/C++", "Qt", "TCP/UDP"],
  },
  {
    id: "uav-recovery",
    chapter: "uav",
    period: "2014 – 2016",
    title: "Bringing a lost aircraft home",
    beats: beats(
      "With GPS degraded or unavailable, neither the crew nor the aircraft has a position to navigate by.",
      "An operator-assisted recovery workflow that uses radio signal strength and range readings to locate the aircraft.",
      "The operator steers in short legs: if the signal grows, keep going; if it fades, turn. Step by step the aircraft is guided back.",
      ["Problem", "What I built", "How it works"],
    ),
    tech: ["C/C++", "Qt", "radio telemetry"],
  },
  {
    id: "uav-discovery",
    chapter: "uav",
    period: "2014 – 2016",
    title: "Applications that find each other",
    beats: beats(
      "The ground-control system was several different applications on one local network, sometimes more than one instance of each. They had to find and connect to each other.",
      "UDP-based service discovery: an application announces itself with a broadcast message on the local network, and the others answer it directly.",
      "A broadcast reaches every machine on the network; each application replies with what it is, and the connections form. An instance that starts later joins in the same way.",
      ["Problem", "What I built", "How it works"],
    ),
    tech: ["C/C++", "UDP broadcast"],
    length: 700,
  },
];

/** Smaller items per employer, shown as one-liners after that employer's scenes. */
export const also: Record<string, string[]> = {
  miro: [
    "Snapshot storage made independent of content type, so data tables could use it instead of a second storage.",
    "Organisation ids added across PostgreSQL tables as groundwork for organisation-based sharding.",
    "Alert routing, dashboards and data repairs for the storage services.",
    "Antivirus scanning that streams files instead of holding them in memory.",
    "Upkeep and tuning of the document and image processing services.",
  ],
  kontur: [
    "Led a five-person engineering and QA team through production performance issues for a major retail customer, moving processing from a customer-hosted application into centrally run services with a thin on-premises agent.",
    "Generalised event correlation from a fixed two-event merge to any set of related events by key, so documents could be assembled from parts arriving independently.",
  ],
};

export const employerOf = (projectId: string) => chapters.find((c) => c.id === projects.find((p) => p.id === projectId)?.chapter)?.employer;
