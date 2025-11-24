import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Database setup
const dbPath = join(__dirname, 'knowledge_base.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    createSchema();
  }
});

function createSchema() {
  db.serialize(() => {
    // Assets Table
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
        pbi_workspace TEXT,
        pbi_report_name TEXT,
        pbi_file_path TEXT,
        pbi_file_name TEXT,
        pbi_update_type TEXT,
        pbi_gateway_required TEXT,
        pbi_gateway_name TEXT,
        pbi_excel_colors TEXT,
        app_type TEXT,
        app_main_database TEXT,
        app_table_name TEXT,
        app_environment TEXT,
        app_linked_flows TEXT
      )
    `);

    // Data Sources Table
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
      )
    `);

    // Meetings Table
    db.run(`
      CREATE TABLE IF NOT EXISTS meetings (
        id TEXT PRIMARY KEY,
        title TEXT,
        date TEXT,
        attendees TEXT,
        content TEXT,
        created_at INTEGER
      )
    `);
  });
}

// Helper to promisify db.all
const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

// Helper to promisify db.run
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

// --- API Routes ---

// Get all knowledge items
app.get('/api/knowledge-base', async (req, res) => {
  try {
    const assets = await dbAll("SELECT * FROM assets ORDER BY updated_at DESC");
    const allSources = await dbAll("SELECT * FROM data_sources");

    const result = assets.map(row => {
      const itemSources = allSources
        .filter(s => s.asset_id === row.id)
        .map(s => ({
          id: s.id,
          name: s.name,
          type: s.type,
          path: s.path,
          updateMethod: s.update_method,
          sourceOwner: s.source_owner,
          observations: s.observations
        }));
      return mapRowToKnowledgeItem(row, itemSources);
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single knowledge item
app.get('/api/knowledge-base/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const assets = await dbAll("SELECT * FROM assets WHERE id = ?", [id]);
    if (assets.length === 0) return res.status(404).json({ error: 'Item not found' });

    const row = assets[0];
    const sources = await dbAll("SELECT * FROM data_sources WHERE asset_id = ?", [id]);
    
    const mappedSources = sources.map(s => ({
      id: s.id,
      name: s.name,
      type: s.type,
      path: s.path,
      updateMethod: s.update_method,
      sourceOwner: s.source_owner,
      observations: s.observations
    }));

    res.json(mapRowToKnowledgeItem(row, mappedSources));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save knowledge item
app.post('/api/knowledge-base', async (req, res) => {
  const item = req.body;
  try {
    await dbRun(`
      INSERT OR REPLACE INTO assets (
        id, title, type, criticality, description, location_url, 
        business_owner, technical_owner, data_sources_text, troubleshooting, tags, 
        created_at, updated_at,
        pbi_workspace, pbi_report_name, pbi_file_path, pbi_file_name, 
        pbi_update_type, pbi_gateway_required, pbi_gateway_name, pbi_excel_colors,
        app_type, app_main_database, app_table_name, app_environment, app_linked_flows
      ) VALUES (
        ?, ?, ?, ?, ?, ?, 
        ?, ?, ?, ?, ?, 
        ?, ?,
        ?, ?, ?, ?, 
        ?, ?, ?, ?,
        ?, ?, ?, ?, ?
      )
    `, [
      item.id, item.title, item.type, item.criticality, item.description, item.locationUrl,
      item.businessOwner, item.technicalOwner, item.dataSources, item.troubleshooting, JSON.stringify(item.tags || []),
      item.createdAt, item.updatedAt,
      item.pbiWorkspace, item.pbiReportName, item.pbiFilePath, item.pbiFileName,
      item.pbiUpdateType, item.pbiGatewayRequired, item.pbiGatewayName, item.pbiExcelColors,
      item.appType, item.appMainDatabase, item.appTableName, item.appEnvironment, item.appLinkedFlows
    ]);

    await dbRun("DELETE FROM data_sources WHERE asset_id = ?", [item.id]);

    if (item.pbiDataSources && item.pbiDataSources.length > 0) {
      for (const ds of item.pbiDataSources) {
        await dbRun(`
          INSERT INTO data_sources (id, asset_id, name, type, path, update_method, source_owner, observations)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [ds.id, item.id, ds.name, ds.type, ds.path, ds.updateMethod, ds.sourceOwner, ds.observations]);
      }
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete knowledge item
app.delete('/api/knowledge-base/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun("DELETE FROM data_sources WHERE asset_id = ?", [id]);
    await dbRun("DELETE FROM assets WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get meetings
app.get('/api/meetings', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM meetings ORDER BY date DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save meeting
app.post('/api/meetings', async (req, res) => {
  const note = req.body;
  try {
    await dbRun(`
      INSERT OR REPLACE INTO meetings (id, title, date, attendees, content, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [note.id, note.title, note.date, note.attendees, note.content, note.createdAt]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete meeting
app.delete('/api/meetings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await dbRun("DELETE FROM meetings WHERE id = ?", [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function mapRowToKnowledgeItem(row, sources) {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    criticality: row.criticality,
    description: row.description,
    locationUrl: row.location_url,
    businessOwner: row.business_owner,
    technicalOwner: row.technical_owner,
    dataSources: row.data_sources_text,
    troubleshooting: row.troubleshooting,
    tags: JSON.parse(row.tags || '[]'),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    pbiWorkspace: row.pbi_workspace,
    pbiReportName: row.pbi_report_name,
    pbiFilePath: row.pbi_file_path,
    pbiFileName: row.pbi_file_name,
    pbiUpdateType: row.pbi_update_type,
    pbiGatewayRequired: row.pbi_gateway_required,
    pbiGatewayName: row.pbi_gateway_name,
    pbiExcelColors: row.pbi_excel_colors,
    pbiDataSources: sources,
    appType: row.app_type,
    appMainDatabase: row.app_main_database,
    appTableName: row.app_table_name,
    appEnvironment: row.app_environment,
    appLinkedFlows: row.app_linked_flows
  };
}

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
