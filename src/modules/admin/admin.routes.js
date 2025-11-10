import express from 'express';
import { isAuth, isGerente } from '../../middleware/auth.js';
import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';

const router = express.Router();

router.post('/backup', isAuth, isGerente, (req, res) => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME, MYSQLDUMP_PATH } = process.env;
  const outDir = path.join(process.cwd(), 'backups');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const outfile = path.join(outDir, `${DB_NAME}-${ts}.sql`);
  const dump = `"${MYSQLDUMP_PATH || 'mysqldump'}" -h ${DB_HOST} -P ${DB_PORT} -u ${DB_USER} ` +
               `${DB_PASS ? `-p${DB_PASS} ` : ''}` +
               `--databases ${DB_NAME} --single-transaction --quick > "${outfile}"`;

  exec(dump, (err) => {
    if (err) return res.status(500).json({ error: 'Backup falló', details: err.message });
    res.json({ message: 'Backup generado', file: `/backups/${path.basename(outfile)}` });
  });
});

export default router;
