-- 000107_localize_default_descriptions.sql
-- Translates the shipped default descriptions, labels, and names that were
-- seeded in English before the app was localized. Only rows that still carry
-- the exact old default value are touched, so administrator edits survive.

BEGIN;

-- Built-in role descriptions (platform roles and per-project copies of the
-- project role templates). The platform roles are also reconciled by the
-- startup seed from defaultroles/manifest.json; updating them here keeps
-- existing projects' role rows in line too.
UPDATE roles SET description = '拥有工作区内所有内容的完整访问权限。', updated_at = NOW()
WHERE description = 'Full access to everything in the workspace.';
UPDATE roles SET description = '拥有工作区及所有项目的完整访问权限，但不能管理用户、工作区角色、服务账号、SSO 和安全设置（仅可查看或不可见）。', updated_at = NOW()
WHERE description = 'Full access to the workspace and every project, except managing users, workspace roles, service accounts, SSO and security settings, which it can only view or not at all.';
UPDATE roles SET description = '每个新账号默认拥有的角色。', updated_at = NOW()
WHERE description = 'The role every new account starts with.';
UPDATE roles SET description = '拥有项目内的完整访问权限。', updated_at = NOW()
WHERE description = 'Full access inside the project.';
UPDATE roles SET description = '创建和编辑项目内容。', updated_at = NOW()
WHERE description = 'Create and edit project content.';
UPDATE roles SET description = '在需求草稿中创建和细化草稿任务；读取代码。', updated_at = NOW()
WHERE description = 'Create and refine draft tasks in Refinement; read code.';
UPDATE roles SET description = '对项目只有只读权限。', updated_at = NOW()
WHERE description = 'Read-only access to the project.';

-- Default task types created with every project.
UPDATE task_types SET name = '任务', description = '需要完成的通用工作项', updated_at = NOW()
WHERE name = 'Task' AND description = 'A general work item that needs to be completed';
UPDATE task_types SET name = '缺陷', description = '需要修复的问题或缺陷', updated_at = NOW()
WHERE name = 'Bug' AND description = 'An issue or defect that needs to be fixed';
UPDATE task_types SET name = '用户故事', description = '面向用户的功能或需求', updated_at = NOW()
WHERE name = 'Story' AND description = 'A user-facing feature or requirement';
UPDATE task_types SET name = '史诗', description = '可拆分为更小任务的大型工作', updated_at = NOW()
WHERE name = 'Epic' AND description = 'A large body of work that can be broken down into smaller tasks';

-- The built-in agent bot account's display name.
UPDATE accounts SET name = 'Cowoker 智能体', updated_at = NOW()
WHERE id = '00000000-0000-0000-0000-000000000002' AND name = 'Paca Agent Bot';

COMMIT;
