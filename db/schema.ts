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
