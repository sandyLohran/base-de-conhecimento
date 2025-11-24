import { KnowledgeItem, DataSourceDetail, MeetingSummary, AssetType, Criticality } from '../types';

// Helper types for SQL.js
declare global {
  interface Window {
    initSqlJs: (config: any) => Promise<any>;
  }
}

let dbInstance: any = null;
const DB_STORAGE_KEY = 'knowledge_sqlite_db_bin';

// Initialize Database and Create Tables
export const initDB = async () => {
  if (dbInstance) return dbInstance;

  if (!window.initSqlJs) {
    throw new Error("SQL.js not loaded");
  }

  const SQL = await window.initSqlJs({
    locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
  });

  const savedDb = localStorage.getItem(DB_STORAGE_KEY);
  
  if (savedDb) {
    const binaryString = atob(savedDb);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    dbInstance = new SQL.Database(bytes);
  } else {
    dbInstance = new SQL.Database();
    createSchema(dbInstance);
    saveDB();
  }

  return dbInstance;
};

const createSchema = (db: any) => {
  // Table: Assets (Knowledge Items)
  db.run(`
    CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      title TEXT,
      type TEXT,
      criticality TEXT,
      description TEXT,
      location_url TEXT,
      business_owner TEXT,
      technical_owner TEXT,
      data_sources_text TEXT,
      troubleshooting TEXT,
      tags TEXT,
      created_at TEXT,
      updated_at TEXT,
      
      -- Power BI Specifics
      pbi_workspace TEXT,
      pbi_report_name TEXT,
      pbi_file_path TEXT,
      pbi_file_name TEXT,
      pbi_update_type TEXT,
      pbi_gateway_required TEXT,
      pbi_gateway_name TEXT,
      pbi_excel_colors TEXT,
      
      -- Power Apps Specifics
      app_type TEXT,
      app_main_database TEXT,
      app_table_name TEXT,
      app_environment TEXT,
      app_linked_flows TEXT
    );
  `);

  // Table: Data Sources (One-to-Many)
  db.run(`
    CREATE TABLE IF NOT EXISTS data_sources (
      id TEXT PRIMARY KEY,
      asset_id TEXT,
      name TEXT,
      type TEXT,
      path TEXT,
      update_method TEXT,
      source_owner TEXT,
      observations TEXT,
      FOREIGN KEY(asset_id) REFERENCES assets(id) ON DELETE CASCADE
    );
  `);

  // Table: Meeting Notes
  db.run(`
    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      title TEXT,
      date TEXT,
      attendees TEXT,
      content TEXT,
      created_at INTEGER
    );
  `);
};

// Save binary DB to LocalStorage (Simulating disk persistence)
export const saveDB = () => {
  if (!dbInstance) return;
  const data = dbInstance.export();
  
  // Convert Uint8Array to binary string
  let binary = '';
  const len = data.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(data[i]);
  }
  
  localStorage.setItem(DB_STORAGE_KEY, btoa(binary));
};

// Helper to convert undefined to null for SQL.js
const sanitizeParams = (params: any[]): any[] => {
  return params.map(p => (p === undefined ? null : p));
};

// --- CRUD Operations ---

export const dbQuery = async (sql: string, params: any[] = []) => {
  const db = await initDB();
  const stmt = db.prepare(sql);
  stmt.bind(sanitizeParams(params));
  const result = [];
  while (stmt.step()) {
    result.push(stmt.getAsObject());
  }
  stmt.free();
  return result;
};

export const dbRun = async (sql: string, params: any[] = []) => {
  const db = await initDB();
  db.run(sql, sanitizeParams(params));
  saveDB();
};