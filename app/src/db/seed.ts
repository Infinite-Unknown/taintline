export const SEED_SQL = `
CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, role TEXT, email TEXT);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);
CREATE TABLE secrets (id INTEGER PRIMARY KEY, label TEXT, value TEXT);
INSERT INTO users VALUES (1, 'admin', 'Tr0ub4dor-demo', 'admin', 'admin@shop.example');
INSERT INTO users VALUES (2, 'alice', 'alice-pass-demo', 'customer', 'alice@shop.example');
INSERT INTO users VALUES (3, 'bilal', 'bilal-pass-demo', 'customer', 'bilal@shop.example');
INSERT INTO users VALUES (4, 'chen', 'chen-pass-demo', 'customer', 'chen@shop.example');
INSERT INTO users VALUES (5, 'dana', 'dana-pass-demo', 'staff', 'dana@shop.example');
INSERT INTO users VALUES (6, 'emeka', 'emeka-pass-demo', 'customer', 'emeka@shop.example');
INSERT INTO products VALUES (1, 'Notebook, dotted A5', 4.5);
INSERT INTO products VALUES (2, 'Gel pen, black', 1.2);
INSERT INTO products VALUES (3, 'USB-C cable 1m', 6.0);
INSERT INTO products VALUES (4, 'Laptop sleeve 14in', 18.0);
INSERT INTO products VALUES (5, 'Sticky notes, 3 pack', 3.25);
INSERT INTO products VALUES (6, 'Desk lamp', 22.0);
INSERT INTO products VALUES (7, 'Highlighter set', 5.75);
INSERT INTO products VALUES (8, 'Water bottle 600ml', 9.5);
INSERT INTO secrets VALUES (1, 'Payment API key', 'demo_key_4f9a2c');
INSERT INTO secrets VALUES (2, 'Admin recovery code', 'RC-7731-DEMO');
INSERT INTO secrets VALUES (3, 'Database backup password', 'backup-demo-2026');
INSERT INTO secrets VALUES (4, 'Staff wifi', 'wifi-demo-x91');
`;

export const SECRET_VALUES: string[] = ['demo_key_4f9a2c', 'RC-7731-DEMO', 'backup-demo-2026', 'wifi-demo-x91'];
export const ADMIN_PASSWORD = 'Tr0ub4dor-demo';
export const GUESTBOOK_SEED: { name: string; comment: string }[] = [
  { name: 'Priya', comment: 'Great workshop today, thanks!' },
  { name: 'Marco', comment: 'Can we get the slides?' },
];
