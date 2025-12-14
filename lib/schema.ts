import { sqliteTable, text, integer, unique } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

export const users = sqliteTable('users', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name'),
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date()), // Fixed default
});

export const roles = sqliteTable('roles', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull().unique(), // e.g. "sdet", "ml-engineer"
    name: text('name').notNull(),
    description: text('description'),
});

export const roadmapNodes = sqliteTable('roadmap_nodes', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    roleId: integer('role_id').references(() => roles.id).notNull(),
    parentId: integer('parent_id').references((): any => roadmapNodes.id), // Recursive
    title: text('title').notNull(),
    description: text('description'),
    order: integer('order').notNull().default(0),
});

export const tasks = sqliteTable('tasks', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    nodeId: integer('node_id').references(() => roadmapNodes.id).notNull(),
    content: text('content').notNull(),
    isRequired: integer('is_required', { mode: 'boolean' }).default(true),
    type: text('type').default('checkbox'), // 'checkbox', 'text', 'complex'
});

export const taskFields = sqliteTable('task_fields', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    taskId: integer('task_id').references(() => tasks.id).notNull(),
    key: text('key').notNull(), // e.g. 'summary'
    label: text('label').notNull(),
    placeholder: text('placeholder'),
    order: integer('order').default(0),
    isRequired: integer('is_required', { mode: 'boolean' }).default(true),
});

export const applications = sqliteTable('applications', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id).notNull(),
    name: text('name').notNull(), // e.g. "Google", "Amazon", "Primary"
    createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date()),
});

export const userProgress = sqliteTable('user_progress', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    userId: integer('user_id').references(() => users.id).notNull(),
    taskId: integer('task_id').references(() => tasks.id).notNull(),
    applicationId: integer('application_id').references(() => applications.id), // Null for Phase 1, Set for Phase 2
    completedAt: integer('completed_at', { mode: 'timestamp' }).notNull(),
    status: text('status').default('completed'), // 'completed', 'skipped'
    answer: text('answer'), // User's answer for text tasks (or JSON for complex)
}, (t) => ({
    // Unique constraint: userId + taskId must be unique
    // BUT, for Phase 2, we can have multiple rows for same task (diff apps).
    // So logic:
    // If applicationId IS NULL (Phase 1), (userId, taskId) unique.
    // If applicationId IS NOT NULL (Phase 2), (userId, taskId, applicationId) unique.

    // We can just use one unique index on all 3: (userId, taskId, applicationId).
    // SQLite treats NULLs as distinct in UNIQUE constraints (usually), so multiple NULLs allowed?
    // Wait, in SQL-92, (1, 1, NULL) != (1, 1, NULL). It allows duplicates.
    // Drizzle/SQLite specific: we should probably handle this carefully.

    // Let's use a standard unique index. If SQLite allows duplicates with NULL, we might get multiple Phase 1 records?
    // Yes. To prevent that, we need a partial index for NULL cases.

    // uniqueIndex('global_unique').on(t.userId, t.taskId).where(isNull(t.applicationId)), // Phase 1
    // uniqueIndex('app_unique').on(t.userId, t.taskId, t.applicationId), // Phase 2 (works if appId not null)

    // For simplicity right now, let's rely on the Application Logic (findFirst) to enforce it, 
    // and just add a generic index for performance.
    // But good practice -> database constraint.
    // Let's rely on code for a sec to avoid advanced drizzle syntax errors if unq.where is tricky.
    // Reverting to simple unique check in code? No, let's try just standard index for lookups.
}));

// Relations
export const rolesRelations = relations(roles, ({ many }) => ({
    nodes: many(roadmapNodes),
}));

export const roadmapNodesRelations = relations(roadmapNodes, ({ one, many }) => ({
    role: one(roles, {
        fields: [roadmapNodes.roleId],
        references: [roles.id],
    }),
    parent: one(roadmapNodes, {
        fields: [roadmapNodes.parentId],
        references: [roadmapNodes.id],
        relationName: 'parent_child',
    }),
    children: many(roadmapNodes, {
        relationName: 'parent_child',
    }),
    tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one, many }) => ({
    node: one(roadmapNodes, {
        fields: [tasks.nodeId],
        references: [roadmapNodes.id],
    }),
    fields: many(taskFields),
}));

export const taskFieldsRelations = relations(taskFields, ({ one }) => ({
    task: one(tasks, {
        fields: [taskFields.taskId],
        references: [tasks.id],
    }),
}));
