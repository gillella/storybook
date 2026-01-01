import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

// Users table
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Children profiles
export const children = sqliteTable("children", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  personality: text("personality", { mode: "json" }).$type<string[]>(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Reference photos for character consistency
export const referencePhotos = sqliteTable("reference_photos", {
  id: text("id").primaryKey(),
  childId: text("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileUrl: text("file_url").notNull(),
  isPrimary: integer("is_primary", { mode: "boolean" }).default(false),
  uploadedAt: integer("uploaded_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Story books
export const storyBooks = sqliteTable("story_books", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  status: text("status", {
    enum: ["draft", "generating", "completed", "failed"],
  })
    .notNull()
    .default("draft"),
  template: text("template").notNull().default("year_of_adventures"),
  questionnaireAnswers: text("questionnaire_answers", { mode: "json" }).$type<
    Record<string, string>
  >(),
  generatedStory: text("generated_story", { mode: "json" }).$type<{
    title: string;
    pages: Array<{
      pageNumber: number;
      text: string;
      sceneDescription: string;
      hasVideo: boolean;
      videoDescription?: string;
    }>;
  }>(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

// Junction table for children in stories
export const storyChildren = sqliteTable("story_children", {
  id: text("id").primaryKey(),
  storyId: text("story_id")
    .notNull()
    .references(() => storyBooks.id, { onDelete: "cascade" }),
  childId: text("child_id")
    .notNull()
    .references(() => children.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("hero"),
});

// Individual pages in a story book
export const pages = sqliteTable("pages", {
  id: text("id").primaryKey(),
  storyId: text("story_id")
    .notNull()
    .references(() => storyBooks.id, { onDelete: "cascade" }),
  pageNumber: integer("page_number").notNull(),
  textContent: text("text_content"),
  illustrationPrompt: text("illustration_prompt"),
  illustrationUrl: text("illustration_url"),
  videoPrompt: text("video_prompt"),
  videoUrl: text("video_url"),
  hasVideo: integer("has_video", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Generation jobs for tracking async AI work
export const generationJobs = sqliteTable("generation_jobs", {
  id: text("id").primaryKey(),
  storyId: text("story_id")
    .notNull()
    .references(() => storyBooks.id, { onDelete: "cascade" }),
  pageId: text("page_id").references(() => pages.id, { onDelete: "cascade" }),
  jobType: text("job_type", {
    enum: ["story_text", "illustration", "video"],
  }).notNull(),
  status: text("status", {
    enum: ["pending", "processing", "completed", "failed"],
  })
    .notNull()
    .default("pending"),
  errorMessage: text("error_message"),
  startedAt: integer("started_at", { mode: "timestamp" }),
  completedAt: integer("completed_at", { mode: "timestamp" }),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  children: many(children),
  storyBooks: many(storyBooks),
}));

export const childrenRelations = relations(children, ({ one, many }) => ({
  user: one(users, {
    fields: [children.userId],
    references: [users.id],
  }),
  referencePhotos: many(referencePhotos),
  storyChildren: many(storyChildren),
}));

export const referencePhotosRelations = relations(referencePhotos, ({ one }) => ({
  child: one(children, {
    fields: [referencePhotos.childId],
    references: [children.id],
  }),
}));

export const storyBooksRelations = relations(storyBooks, ({ one, many }) => ({
  user: one(users, {
    fields: [storyBooks.userId],
    references: [users.id],
  }),
  storyChildren: many(storyChildren),
  pages: many(pages),
  generationJobs: many(generationJobs),
}));

export const storyChildrenRelations = relations(storyChildren, ({ one }) => ({
  story: one(storyBooks, {
    fields: [storyChildren.storyId],
    references: [storyBooks.id],
  }),
  child: one(children, {
    fields: [storyChildren.childId],
    references: [children.id],
  }),
}));

export const pagesRelations = relations(pages, ({ one }) => ({
  story: one(storyBooks, {
    fields: [pages.storyId],
    references: [storyBooks.id],
  }),
}));

export const generationJobsRelations = relations(generationJobs, ({ one }) => ({
  story: one(storyBooks, {
    fields: [generationJobs.storyId],
    references: [storyBooks.id],
  }),
  page: one(pages, {
    fields: [generationJobs.pageId],
    references: [pages.id],
  }),
}));
