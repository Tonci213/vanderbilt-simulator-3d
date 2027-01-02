import {sqliteTable, integer, text, index} from "drizzle-orm/sqlite-core";
// Visitors have temporary tickets. Invitations and recent messages use cascading session references.
export const visitors=sqliteTable("visitors",{
  ticket:text("ticket").primaryKey(),
  sid:text("sid").notNull(),
  nickname:text("nickname").notNull().default(""),
  space:text("space").notNull(),
  px:integer("px").notNull(), pz:integer("pz").notNull(),
  heading:integer("heading").notNull(),
  beneath:integer("beneath").notNull(),
  waved:integer("waved").notNull(),
  seen:integer("seen").notNull(),
},t=>[index("space_recent").on(t.space,t.seen),index("expired").on(t.seen)]);

// A visitor's ticket is a server-side foreign key only. Cascades remove the
// conversation and per-pair limits as soon as either session disappears.
export const whispers=sqliteTable("whispers",{
  id:text("id").primaryKey(),
  host:text("host").notNull().references(()=>visitors.ticket,{onDelete:"cascade"}),
  guest:text("guest").notNull().references(()=>visitors.ticket,{onDelete:"cascade"}),
  active:integer("active").notNull().default(0),
  expires:integer("expires").notNull(),
  hostSent:integer("host_sent").notNull().default(0),
  guestSent:integer("guest_sent").notNull().default(0),
  messages:text("messages").notNull().default("[]"),
},t=>[index("whisper_host").on(t.host),index("whisper_guest").on(t.guest),index("whisper_expiry").on(t.expires)]);

export const whisperLimits=sqliteTable("whisper_limits",{
  id:text("id").primaryKey(),
  actor:text("actor").notNull().references(()=>visitors.ticket,{onDelete:"cascade"}),
  other:text("other").notNull().references(()=>visitors.ticket,{onDelete:"cascade"}),
  invited:integer("invited").notNull().default(0),
  blocked:integer("blocked").notNull().default(0),
},t=>[index("whisper_actor").on(t.actor),index("whisper_other").on(t.other)]);

export const privateGameVisitors=sqliteTable("private_game_visitors",{
  browserId:text("browser_id").primaryKey(),
  firstSeen:integer("first_seen").notNull(),
});
export const privateGameProfiles=sqliteTable("private_game_profiles",{
  browserId:text("browser_id").primaryKey().references(()=>privateGameVisitors.browserId),
  version:integer("version").notNull(),
  nickname:text("nickname").notNull(),
  major:text("major").notNull(),
  appearance:text("appearance").notNull(),
  study:text("study").notNull(),
  updatedAt:integer("updated_at").notNull(),
});
export const privateGameTotals=sqliteTable("private_game_totals",{
  id:integer("id").primaryKey(),
  uniqueBrowsers:integer("unique_browsers").notNull(),
  savedProfiles:integer("saved_profiles").notNull(),
});

// Consent-based statistics; no raw avatar, name, contact details or location.
export const gameAnalyticsSessions=sqliteTable("game_analytics_sessions",{
 sessionDayId:text("session_day_id").primaryKey(),
 browserId:text("browser_id").notNull(),
 day:text("day").notNull(),
 firstSeen:integer("first_seen").notNull(),lastSeen:integer("last_seen").notNull(),
 clicks:integer("clicks").notNull(),starts:integer("starts").notNull(),
 tourStarts:integer("tour_starts").notNull(),studentStarts:integer("student_starts").notNull(),
 tourSeconds:integer("tour_seconds").notNull(),studentSeconds:integer("student_seconds").notNull(),
 missionCompletions:integer("mission_completions").notNull(),profileSaved:integer("profile_saved").notNull(),profileNew:integer("profile_new").notNull(),sampleNo:integer("sample_no").notNull(),played:integer("played").notNull(),
 mode:text("mode").notNull(),language:text("language").notNull(),level:integer("level").notNull(),reachedLevel:integer("reached_level").notNull(),
 stage:text("stage").notNull(),year:integer("year").notNull(),mission:integer("mission").notNull(),missionLimit:integer("mission_limit").notNull(),
},t=>[index("game_analytics_day").on(t.day),index("game_analytics_player").on(t.browserId,t.lastSeen)]);

// Explicit player-name sharing only. No legacy names or private avatar data.
export const gameAnalyticsNames=sqliteTable("game_analytics_names",{
 browserId:text("browser_id").primaryKey(),
 nickname:text("nickname").notNull(),
 revoked:integer("revoked").notNull().default(0),
});

// Pseudonymous gameplay sessions: server-observed events only, independent of day buckets.
export const gamePlaySessions=sqliteTable("game_play_sessions",{
 playId:text("play_id").primaryKey(),browserId:text("browser_id").notNull(),
 startedAt:integer("started_at"),lastSeen:integer("last_seen").notNull(),endedAt:integer("ended_at"),
 sampleNo:integer("sample_no").notNull(),state:text("state").notNull(),mode:text("mode").notNull(),activeSeconds:integer("active_seconds").notNull(),
},t=>[index("game_play_recent").on(t.lastSeen),index("game_play_browser").on(t.browserId,t.lastSeen)]);

// Coarse country audience counts, intentionally separate from player IDs and profiles.
// Domain-separated country-specific pseudonyms are only used for deduplication.
export const gameGeoDaily=sqliteTable("game_geo_daily",{
 geoDayId:text("geo_day_id").primaryKey(),
 geoId:text("geo_id").notNull(),
 day:text("day").notNull(),
 country:text("country").notNull(),
 played:integer("played").notNull(),
},t=>[index("game_geo_day_country").on(t.day,t.country)]);
