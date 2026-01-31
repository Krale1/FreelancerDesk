// Schema versioning
export const createSchemaMetaTable = `
CREATE TABLE IF NOT EXISTS schema_meta (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);`;

export const getSchemaVersion = `
SELECT value FROM schema_meta WHERE key = 'schema_version' LIMIT 1;`;

export const setSchemaVersion = `
INSERT INTO schema_meta (key, value)
VALUES ('schema_version', ?)
ON CONFLICT(key) DO UPDATE SET value = excluded.value;`;

// Users (auth)
export const createUsersTable = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('client', 'freelancer')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar_url TEXT,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);`;

export const createUsersIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);`,
];

export const insertUser = `
INSERT INTO users (id, role, full_name, email, password_salt, password_hash, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?);`;

export const selectUserByEmail = `
SELECT id, role, full_name, email, password_salt, password_hash, created_at
FROM users
WHERE email = ?
LIMIT 1;`;

export const selectUserById = `
SELECT id, role, full_name, email, avatar_url, password_salt, password_hash, created_at
FROM users
WHERE id = ?
LIMIT 1;`;

export const updateUserProfile = `
UPDATE users
SET full_name = ?, email = ?, avatar_url = ?
WHERE id = ?;`;

export const createFreelancerProfilesTable = `
CREATE TABLE IF NOT EXISTS freelancer_profiles (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  headline TEXT,
  bio TEXT,
  skills_json TEXT,
  github_username TEXT,
  avatar_url TEXT,
  created_at TEXT NOT NULL
);`;

export const createFreelancerProfilesIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_freelancer_profiles_name ON freelancer_profiles(display_name);`,
];

export const insertFreelancerProfile = `
INSERT INTO freelancer_profiles (
  id,
  display_name,
  headline,
  bio,
  skills_json,
  github_username,
  avatar_url,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);`;

export const upsertFreelancerProfile = `
INSERT INTO freelancer_profiles (
  id,
  display_name,
  headline,
  bio,
  skills_json,
  github_username,
  avatar_url,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(id) DO UPDATE SET
  display_name = excluded.display_name,
  headline = excluded.headline,
  bio = excluded.bio,
  skills_json = excluded.skills_json,
  github_username = excluded.github_username,
  avatar_url = excluded.avatar_url,
  created_at = excluded.created_at;`;

export const selectAllFreelancerProfiles = `
SELECT id, display_name, headline, bio, skills_json, github_username, avatar_url, created_at
FROM freelancer_profiles
ORDER BY display_name ASC;`;

export const countFreelancerProfiles = `
SELECT COUNT(1) as count FROM freelancer_profiles;`;

export const selectFreelancerProfileById = `
SELECT id, display_name, headline, bio, skills_json, github_username, avatar_url, created_at
FROM freelancer_profiles
WHERE id = ?
LIMIT 1;`;

export const updateFreelancerProfile = `
UPDATE freelancer_profiles
SET display_name = ?, headline = ?, bio = ?, skills_json = ?, github_username = ?, avatar_url = ?
WHERE id = ?;`;

// Projects
export const createProjectsTable = `
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY NOT NULL,
  freelancer_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  image_urls_json TEXT,
  technologies_json TEXT,
  project_url TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createProjectsIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_projects_freelancer_id ON projects(freelancer_id);`,
];

export const insertProject = `
INSERT INTO projects (id, freelancer_id, title, description, image_url, image_urls_json, technologies_json, project_url, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;

export const selectProjectsByFreelancerId = `
SELECT id, freelancer_id, title, description, image_url, image_urls_json, technologies_json, project_url, created_at
FROM projects
WHERE freelancer_id = ?
ORDER BY created_at DESC;`;

export const selectProjectById = `
SELECT id, freelancer_id, title, description, image_url, image_urls_json, technologies_json, project_url, created_at
FROM projects
WHERE id = ?
LIMIT 1;`;

export const updateProject = `
UPDATE projects
SET title = ?, description = ?, image_url = ?, image_urls_json = ?, technologies_json = ?, project_url = ?
WHERE id = ?;`;

export const deleteProject = `
DELETE FROM projects WHERE id = ?;`;

// Services
export const createServicesTable = `
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY NOT NULL,
  freelancer_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price_range TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createServicesIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_services_freelancer_id ON services(freelancer_id);`,
];

export const insertService = `
INSERT INTO services (id, freelancer_id, name, description, price_range, created_at)
VALUES (?, ?, ?, ?, ?, ?);`;

export const selectServicesByFreelancerId = `
SELECT id, freelancer_id, name, description, price_range, created_at
FROM services
WHERE freelancer_id = ?
ORDER BY name ASC;`;

export const selectServiceById = `
SELECT id, freelancer_id, name, description, price_range, created_at
FROM services
WHERE id = ?
LIMIT 1;`;

export const updateService = `
UPDATE services
SET name = ?, description = ?, price_range = ?
WHERE id = ?;`;

export const deleteService = `
DELETE FROM services WHERE id = ?;`;

// Testimonials
export const createTestimonialsTable = `
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY NOT NULL,
  freelancer_id TEXT NOT NULL,
  client_id TEXT,
  contract_id TEXT,
  client_name TEXT NOT NULL,
  client_title TEXT,
  rating INTEGER CHECK(rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createTestimonialsIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_testimonials_freelancer_id ON testimonials(freelancer_id);`,
  `CREATE INDEX IF NOT EXISTS idx_testimonials_client_id ON testimonials(client_id);`,
  `CREATE INDEX IF NOT EXISTS idx_testimonials_contract_id ON testimonials(contract_id);`,
];

export const insertTestimonial = `
INSERT INTO testimonials (
  id,
  freelancer_id,
  client_id,
  contract_id,
  client_name,
  client_title,
  rating,
  comment,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;

export const selectTestimonialsByFreelancerId = `
SELECT id, freelancer_id, client_id, contract_id, client_name, client_title, rating, comment, created_at
FROM testimonials
WHERE freelancer_id = ?
ORDER BY created_at DESC;`;

export const selectTestimonialsByClientId = `
SELECT id, freelancer_id, client_id, contract_id, client_name, client_title, rating, comment, created_at
FROM testimonials
WHERE client_id = ?
ORDER BY created_at DESC;`;

export const selectTestimonialByContractId = `
SELECT id, freelancer_id, client_id, contract_id, client_name, client_title, rating, comment, created_at
FROM testimonials
WHERE contract_id = ?
LIMIT 1;`;

// Notifications
export const createNotificationsTable = `
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  category TEXT NOT NULL CHECK(category IN ('messages', 'contracts', 'requests')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);`;

export const createNotificationsIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_category ON notifications(category);`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);`,
];

export const insertNotification = `
INSERT INTO notifications (id, user_id, category, title, body, is_read, created_at)
VALUES (?, ?, ?, ?, ?, ?, ?);`;

export const selectUnreadNotificationCountsByUser = `
SELECT category, COUNT(1) as count
FROM notifications
WHERE user_id = ? AND is_read = 0
GROUP BY category;`;

export const markNotificationsReadByCategory = `
UPDATE notifications
SET is_read = 1
WHERE user_id = ? AND category = ? AND is_read = 0;`;

// Job requests
export const createJobRequestsTable = `
CREATE TABLE IF NOT EXISTS job_requests (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL,
  freelancer_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  deadline TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending', 'accepted', 'rejected')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createJobRequestsIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_job_requests_client_id ON job_requests(client_id);`,
  `CREATE INDEX IF NOT EXISTS idx_job_requests_freelancer_id ON job_requests(freelancer_id);`,
  `CREATE INDEX IF NOT EXISTS idx_job_requests_status ON job_requests(status);`,
];

export const insertJobRequest = `
INSERT INTO job_requests (
  id,
  client_id,
  freelancer_id,
  title,
  description,
  amount,
  deadline,
  status,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;

export const selectJobRequestsByClientId = `
SELECT id, client_id, freelancer_id, title, description, amount, deadline, status, created_at
FROM job_requests
WHERE client_id = ?
ORDER BY created_at DESC;`;

export const selectJobRequestsByFreelancerId = `
SELECT id, client_id, freelancer_id, title, description, amount, deadline, status, created_at
FROM job_requests
WHERE freelancer_id = ?
ORDER BY created_at DESC;`;

export const selectJobRequestsByClientIdDetailed = `
SELECT
  jr.id,
  jr.client_id,
  jr.freelancer_id,
  jr.title,
  jr.description,
  jr.amount,
  jr.deadline,
  jr.status,
  jr.created_at,
  fp.display_name AS freelancer_name
FROM job_requests jr
JOIN freelancer_profiles fp ON fp.id = jr.freelancer_id
WHERE jr.client_id = ?
ORDER BY jr.created_at DESC;`;

export const selectJobRequestsByFreelancerIdDetailed = `
SELECT
  jr.id,
  jr.client_id,
  jr.freelancer_id,
  jr.title,
  jr.description,
  jr.amount,
  jr.deadline,
  jr.status,
  jr.created_at,
  u.full_name AS client_name
FROM job_requests jr
JOIN users u ON u.id = jr.client_id
WHERE jr.freelancer_id = ?
ORDER BY jr.created_at DESC;`;

export const selectActiveContractsCountByFreelancerId = `
SELECT COUNT(1) as count
FROM contracts
WHERE freelancer_id = ?
  AND status = 'active';`;

export const selectCompletedContractsCountByFreelancerId = `
SELECT COUNT(1) as count
FROM contracts
WHERE freelancer_id = ?
  AND status = 'completed';`;

export const selectPendingInvoicesCountByFreelancerId = `
SELECT COUNT(1) as count
FROM invoices
WHERE freelancer_id = ?
  AND status IN ('draft', 'sent', 'overdue');`;

export const updateJobRequestStatus = `
UPDATE job_requests
SET status = ?
WHERE id = ?;`;

export const deleteJobRequestById = `
DELETE FROM job_requests WHERE id = ?;`;

// Contracts
export const createContractsTable = `
CREATE TABLE IF NOT EXISTS contracts (
  id TEXT PRIMARY KEY NOT NULL,
  job_request_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  freelancer_id TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  budget_range TEXT,
  deadline TEXT,
  amount REAL NOT NULL,
  currency TEXT NOT NULL,
  start_date TEXT,
  end_date TEXT,
  status TEXT NOT NULL CHECK(status IN ('active', 'submitted', 'completed', 'cancelled')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (job_request_id) REFERENCES job_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createContractsIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_contracts_freelancer_id ON contracts(freelancer_id);`,
  `CREATE INDEX IF NOT EXISTS idx_contracts_client_id ON contracts(client_id);`,
  `CREATE INDEX IF NOT EXISTS idx_contracts_job_request_id ON contracts(job_request_id);`,
  `CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);`,
];

export const insertContract = `
INSERT INTO contracts (
  id,
  job_request_id,
  client_id,
  freelancer_id,
  title,
  summary,
  budget_range,
  deadline,
  amount,
  currency,
  start_date,
  end_date,
  status,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;

export const selectAcceptedJobRequestsWithoutContractByFreelancerId = `
SELECT
  jr.id,
  jr.client_id,
  jr.freelancer_id,
  jr.title,
  jr.description,
  jr.amount,
  jr.deadline,
  jr.status,
  jr.created_at,
  u.full_name AS client_name
FROM job_requests jr
JOIN users u ON u.id = jr.client_id
LEFT JOIN contracts c ON c.job_request_id = jr.id
WHERE jr.freelancer_id = ?
  AND jr.status = 'accepted'
  AND c.id IS NULL
ORDER BY jr.created_at DESC;`;

export const selectContractsByFreelancerIdDetailed = `
SELECT
  c.id,
  c.job_request_id,
  c.client_id,
  c.freelancer_id,
  c.title,
  c.summary,
  c.budget_range,
  c.deadline,
  c.amount,
  c.currency,
  c.start_date,
  c.end_date,
  c.status,
  c.created_at,
  u.full_name AS client_name
FROM contracts c
JOIN users u ON u.id = c.client_id
WHERE c.freelancer_id = ?
ORDER BY c.created_at DESC;`;

export const selectContractsByClientIdDetailed = `
SELECT
  c.id,
  c.job_request_id,
  c.client_id,
  c.freelancer_id,
  c.title,
  c.summary,
  c.budget_range,
  c.deadline,
  c.amount,
  c.currency,
  c.start_date,
  c.end_date,
  c.status,
  c.created_at,
  fp.display_name AS freelancer_name
FROM contracts c
JOIN freelancer_profiles fp ON fp.id = c.freelancer_id
WHERE c.client_id = ?
ORDER BY c.created_at DESC;`;

export const selectClientsByFreelancerId = `
SELECT
  u.id AS client_id,
  u.full_name AS client_name,
  u.avatar_url AS client_avatar_url,
  COUNT(CASE WHEN c.status = 'active' THEN 1 END) AS active_contracts,
  COUNT(CASE WHEN c.status = 'completed' THEN 1 END) AS completed_contracts,
  MAX(c.created_at) AS last_activity
FROM contracts c
JOIN users u ON u.id = c.client_id
WHERE c.freelancer_id = ?
GROUP BY u.id
ORDER BY last_activity DESC;`;

export const updateContractStatus = `
UPDATE contracts
SET status = ?
WHERE id = ?;`;

// Invoices
export const createInvoicesTable = `
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY NOT NULL,
  contract_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  freelancer_id TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT NOT NULL,
  due_date TEXT,
  status TEXT NOT NULL CHECK(status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  notes TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT,
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createInvoicesIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_invoices_contract_id ON invoices(contract_id);`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_freelancer_id ON invoices(freelancer_id);`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);`,
  `CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);`,
];

export const insertInvoice = `
INSERT INTO invoices (
  id,
  contract_id,
  client_id,
  freelancer_id,
  amount,
  currency,
  due_date,
  status,
  notes,
  created_at,
  paid_at
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;

export const selectInvoicesByFreelancerId = `
SELECT
  id,
  contract_id,
  client_id,
  freelancer_id,
  amount,
  currency,
  due_date,
  status,
  notes,
  created_at,
  paid_at
FROM invoices
WHERE freelancer_id = ?
ORDER BY created_at DESC;`;

export const selectInvoicesByFreelancerIdDetailed = `
SELECT
  i.id,
  i.contract_id,
  i.client_id,
  i.freelancer_id,
  i.amount,
  i.currency,
  i.due_date,
  i.status,
  i.notes,
  i.created_at,
  i.paid_at,
  c.title AS contract_title,
  u.full_name AS client_name
FROM invoices i
JOIN contracts c ON c.id = i.contract_id
JOIN users u ON u.id = i.client_id
WHERE i.freelancer_id = ?
ORDER BY i.created_at DESC;`;

export const selectInvoicesByClientId = `
SELECT
  id,
  contract_id,
  client_id,
  freelancer_id,
  amount,
  currency,
  due_date,
  status,
  notes,
  created_at,
  paid_at
FROM invoices
WHERE client_id = ?
ORDER BY created_at DESC;`;

export const updateInvoiceStatus = `
UPDATE invoices
SET status = ?, paid_at = ?
WHERE id = ?;`;

export const updateInvoiceStatusByContractId = `
UPDATE invoices
SET status = ?, paid_at = ?
WHERE contract_id = ?;`;

// Messages
export const createMessagesTable = `
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY NOT NULL,
  client_id TEXT NOT NULL,
  freelancer_id TEXT NOT NULL,
  sender_role TEXT NOT NULL DEFAULT 'client' CHECK(sender_role IN ('client', 'freelancer')),
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES freelancer_profiles(id) ON DELETE CASCADE
);`;

export const createMessagesIndexes = [
  `CREATE INDEX IF NOT EXISTS idx_messages_client_id ON messages(client_id);`,
  `CREATE INDEX IF NOT EXISTS idx_messages_freelancer_id ON messages(freelancer_id);`,
];

export const insertMessage = `
INSERT INTO messages (
  id,
  client_id,
  freelancer_id,
  subject,
  body,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?);`;

export const insertMessageWithSender = `
INSERT INTO messages (
  id,
  client_id,
  freelancer_id,
  sender_role,
  subject,
  body,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?);`;

export const insertMessageWithSenderIgnore = `
INSERT OR IGNORE INTO messages (
  id,
  client_id,
  freelancer_id,
  sender_role,
  subject,
  body,
  created_at
)
VALUES (?, ?, ?, ?, ?, ?, ?);`;

export const selectMessagesByClientIdDetailed = `
SELECT
  m.id,
  m.client_id,
  m.freelancer_id,
  m.sender_role,
  m.subject,
  m.body,
  m.created_at,
  fp.display_name AS freelancer_name
FROM messages m
JOIN freelancer_profiles fp ON fp.id = m.freelancer_id
WHERE m.client_id = ?
ORDER BY m.created_at DESC;`;

export const selectMessagesByFreelancerIdDetailed = `
SELECT
  m.id,
  m.client_id,
  m.freelancer_id,
  m.sender_role,
  m.subject,
  m.body,
  m.created_at,
  u.full_name AS client_name,
  u.avatar_url AS client_avatar_url
FROM messages m
JOIN users u ON u.id = m.client_id
WHERE m.freelancer_id = ?
ORDER BY m.created_at DESC;`;
