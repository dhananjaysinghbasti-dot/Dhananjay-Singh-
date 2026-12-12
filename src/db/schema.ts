import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('QR Pro User'),
  photoUrl: text('photo_url'),
  role: text('role').notNull().default('user'),
  plan: text('plan').notNull().default('free'),
  language: text('language').notNull().default('en'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  lastActiveAt: timestamp('last_active_at').defaultNow().notNull(),
});

export const scanHistory = pgTable('scan_history', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  rawValue: text('raw_value').notNull(),
  format: text('format').notNull().default('QR_CODE'),
  category: text('category').notNull().default('text'),
  securityStatus: text('security_status').notNull().default('safe'),
  securityNotes: text('security_notes').notNull().default(''),
  source: text('source').notNull().default('camera'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const generatedQrs = pgTable('generated_qrs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  qrType: text('qr_type').notNull(),
  payload: text('payload').notNull(),
  fgColor: text('fg_color').notNull().default('#0F172A'),
  bgColor: text('bg_color').notNull().default('#FFFFFF'),
  hasLogo: boolean('has_logo').notNull().default(false),
  resolution: integer('resolution').notNull().default(1024),
  downloadFormat: text('download_format').notNull().default('png'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const qrTemplates = pgTable('qr_templates', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  fgColor: text('fg_color').notNull(),
  bgColor: text('bg_color').notNull(),
  description: text('description').notNull(),
  isPremium: boolean('is_premium').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  scans: many(scanHistory),
  generatedQrs: many(generatedQrs),
}));

export const scanHistoryRelations = relations(scanHistory, ({ one }) => ({
  user: one(users, {
    fields: [scanHistory.userId],
    references: [users.id],
  }),
}));

export const generatedQrsRelations = relations(generatedQrs, ({ one }) => ({
  user: one(users, {
    fields: [generatedQrs.userId],
    references: [users.id],
  }),
}));
