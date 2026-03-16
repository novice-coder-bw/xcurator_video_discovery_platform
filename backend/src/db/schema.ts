import { pgTable, serial, text, timestamp, integer, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

/**
 * Video entity representing scraped video metadata from partner sites
 */
export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  videoUrlLow: text('video_url_low').unique(),
  videoUrlHigh: text('video_url_high'),
  videoUrlHls: text('video_url_hls'),
  duration: text('duration'),
  views: text('views'),
  uploader: text('uploader'),
  sourceUrl: text('source_url').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  sourceUrlIdx: uniqueIndex('videos_source_url_idx').on(table.sourceUrl),
  titleIdx: index('videos_title_idx').on(table.title),
  createdAtIdx: index('videos_created_at_idx').on(table.createdAt),
}));

/**
 * Tag entity representing content categories or keywords
 */
export const tags = pgTable('tags', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

/**
 * Performer entity representing content creators or actors
 */
export const performers = pgTable('performers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

/**
 * Junction table for many-to-many relationship between videos and tags
 */
export const videoTags = pgTable('video_tags', {
  videoId: integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  tagId: integer('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
});

/**
 * Junction table for many-to-many relationship between videos and performers
 */
export const videoPerformers = pgTable('video_performers', {
  videoId: integer('video_id').notNull().references(() => videos.id, { onDelete: 'cascade' }),
  performerId: integer('performer_id').notNull().references(() => performers.id, { onDelete: 'cascade' }),
});

// Define relationships for easier querying
export const videosRelations = relations(videos, ({ many }) => ({
  tags: many(videoTags),
  performers: many(videoPerformers),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  videos: many(videoTags),
}));

export const performersRelations = relations(performers, ({ many }) => ({
  videos: many(videoPerformers),
}));

export const videoTagsRelations = relations(videoTags, ({ one }) => ({
  video: one(videos, { fields: [videoTags.videoId], references: [videos.id] }),
  tag: one(tags, { fields: [videoTags.tagId], references: [tags.id] }),
}));

export const videoPerformersRelations = relations(videoPerformers, ({ one }) => ({
  video: one(videos, { fields: [videoPerformers.videoId], references: [videos.id] }),
  performer: one(performers, { fields: [videoPerformers.performerId], references: [performers.id] }),
}));
