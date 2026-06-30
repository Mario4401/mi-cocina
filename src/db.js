import initSqlJs from "sql.js";

export async function initDatabase() {
  const SQL = await initSqlJs({
    locateFile: file => `https://sql.js.org/dist/${file}`
  });

  const db = new SQL.Database();
  db.run(`
    CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, barcode TEXT);
    CREATE TABLE IF NOT EXISTS pantry_items (id INTEGER PRIMARY KEY, product_id INTEGER, quantity REAL, unit TEXT, expiry_date TEXT, purchase_date TEXT, price_paid REAL, store_id INTEGER);
    CREATE TABLE IF NOT EXISTS receipts (id INTEGER PRIMARY KEY, store_id INTEGER, date TEXT, total REAL, discount_total REAL, photo_path TEXT, raw_ocr_json TEXT);
    CREATE TABLE IF NOT EXISTS receipt_items (id INTEGER PRIMARY KEY, receipt_id INTEGER, product_name TEXT, quantity REAL, unit_price REAL, total_price REAL, discount REAL);
    CREATE TABLE IF NOT EXISTS recipes (id INTEGER PRIMARY KEY, name TEXT, description TEXT, tags TEXT, prep_minutes INTEGER, servings INTEGER, steps_json TEXT, photo_path TEXT);
    CREATE TABLE IF NOT EXISTS recipe_ingredients (id INTEGER PRIMARY KEY, recipe_id INTEGER, product_id INTEGER, quantity REAL, unit TEXT);
    CREATE TABLE IF NOT EXISTS stores (id INTEGER PRIMARY KEY, name TEXT, color_tag TEXT);
    CREATE TABLE IF NOT EXISTS shopping_list (id INTEGER PRIMARY KEY, product_id INTEGER, quantity REAL, unit TEXT, store_id INTEGER, added_reason TEXT, checked INTEGER);
    CREATE TABLE IF NOT EXISTS discounts (id INTEGER PRIMARY KEY, receipt_id INTEGER, description TEXT, value REAL, expiry_date TEXT);
  `);

  return db;
}
