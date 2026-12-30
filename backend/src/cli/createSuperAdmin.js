import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { closePool, query } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import { hashPassword } from '../utils/authTokens.js';
import { logger } from '../utils/logger.js';

/**
 * Creates the first SUPER_ADMIN account securely via CLI.
 * Usage: npm run admin:create -- --name "Full Name" --email "admin@zeninpharma.com"
 */
function parseCliArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : '';
      args[key] = val;
    }
  }
  return args;
}

export async function createSuperAdmin({ fullName, email, password, dbQuery = query }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!fullName || String(fullName).trim().length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error('A valid email address is required.');
  }
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(String(password || ''))) {
    throw new Error('Password must be 8–72 characters with at least one letter and one number.');
  }

  const existingSuperAdmins = await dbQuery(
    'SELECT id FROM users WHERE role = ? LIMIT 1',
    [ROLES.SUPER_ADMIN]
  );
  if (existingSuperAdmins.length > 0) {
    throw new Error('A SUPER_ADMIN already exists. Use the admin panel to manage staff.');
  }

  const existingEmail = await dbQuery('SELECT id FROM users WHERE email = ? LIMIT 1', [
    normalizedEmail,
  ]);
  if (existingEmail.length > 0) {
    throw new Error('An account with that email already exists.');
  }

  const passwordHash = await hashPassword(password);
  const result = await dbQuery(
    `INSERT INTO users (full_name, email, password_hash, role, is_active, email_verified)
     VALUES (?, ?, ?, ?, 1, 1)`,
    [String(fullName).trim(), normalizedEmail, passwordHash, ROLES.SUPER_ADMIN]
  );

  return { id: result.insertId, email: normalizedEmail, role: ROLES.SUPER_ADMIN };
}

async function runCli() {
  const args = parseCliArgs(process.argv.slice(2));
  const rl = readline.createInterface({ input, output });

  try {
    const fullName = args.name || (await rl.question('Super Admin Full Name: '));
    const email = args.email || (await rl.question('Super Admin Email: '));
    const password = args.password || (await rl.question('Super Admin Password (min 8 chars, letters + numbers): '));

    const created = await createSuperAdmin({ fullName, email, password });
    logger.info('First SUPER_ADMIN created successfully', {
      id: created.id,
      email: created.email,
      role: created.role,
    });
  } finally {
    rl.close();
    await closePool();
  }
}

if (process.argv[1] && process.argv[1].endsWith('createSuperAdmin.js')) {
  runCli()
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error(`Super Admin CLI failed: ${err.message}`);
      process.exit(1);
    });
}
