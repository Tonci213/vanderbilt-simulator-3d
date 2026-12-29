import {sqliteTable, integer, text, index} from "drizzle-orm/sqlite-core";
// Only the latest in-game position. There is no account, message or history table.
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
