import 'dotenv/config';
import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';

const {
  DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME
} = process.env;

// ruta a mysqldump (ajústala en Windows si no está en PATH)
const MYSQLDUMP = process.env.MYSQLDUMP_PATH || 'mysqldump';

const outDir = path.join(process.cwd(), 'backups');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const ts = new Date().toISOString().replace(/[:.]/g, '-'); // 2025-11-09T06-12-30-123Z
const outfile = path.join(outDir, `${DB_NAME}-${ts}.sql`);

// comando mysqldump
// --routines y --events por si los usaras; si no, puedes quitarlos.
const cmd = `"${MYSQLDUMP}" -h ${DB_HOST} -P ${DB_PORT} -u ${DB_USER} ` +
            `${DB_PASS ? `-p${DB_PASS} ` : ''}` +
            `--databases ${DB_NAME} --routines --events --single-transaction --quick > "${outfile}"`;

console.log('Ejecutando:', cmd);
exec(cmd, (err) => {
  if (err) {
    console.error('Error en backup:', err.message);
    process.exit(1);
  }
  console.log('Backup generado en:', outfile);
  process.exit(0);
});
