import { pgTable, text, integer, serial, timestamp, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const roles = pgTable('roles', {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(), // e.g. "sdet", "ml-engineer"
    name: text('name').notNull(),
    description: text('description'),
});

export const roadmapNodes = pgTable('roadmap_nodes', {
    id: serial('id').primaryKey(),
    roleId: integer('role_id').references(() => roles.id).notNull(),
    parentId: integer('parent_id').references((): any => roadmapNodes.id), // Recursive
    title: text('title').notNull(),
    description: text('description'),
    order: integer('order').notNull().default(0),
});

export const tasks = pgTable('tasks', {
    id: serial('id').primaryKey(),
    nodeId: integer('node_id').references(() => roadmapNodes.id).notNull(),
    content: text('content').notNull(),
    isRequired: boolean('is_required').default(true),
    type: text('type').default('checkbox'), // 'checkbox', 'text', 'complex'
});

export const taskFields = pgTable('task_fields', {
    id: serial('id').primaryKey(),
    taskId: integer('task_id').references(() => tasks.id).notNull(),
    key: text('key').notNull(), // e.g. 'summary'
    label: text('label').notNull(),
    placeholder: text('placeholder'),
    order: integer('order').default(0),
    isRequired: boolean('is_required').default(true),
});

export const applications = pgTable('applications', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id).notNull(),
    name: text('name').notNull(), // e.g. "Google", "Amazon", "Primary"
    createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const userProgress = pgTable('user_progress', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id).notNull(),
    taskId: integer('task_id').references(() => tasks.id).notNull(),
    applicationId: integer('application_id').references(() => applications.id), // Null for Phase 1, Set for Phase 2
    completedAt: timestamp('completed_at').notNull(),
    status: text('status').default('completed'), // 'completed', 'skipped'
    answer: text('answer'), // User's answer for text tasks (or JSON for complex)
    metadata: text('metadata'), // JSON string for internal task state (e.g. assigned projects)
});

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
