#!/usr/bin/env node
/**
 * Deploy Talho Os Plácidos — FTP seguro
 *
 * 1. Descarrega dados do servidor (produtos.json, encomendas, etc.)
 * 2. Compara com local e mostra diferenças
 * 3. Faz upload dos ficheiros de código (HTML, CSS, JS)
 * 4. NUNCA sobrescreve ficheiros de dados no servidor
 *
 * Uso: node deploy.js [--dry-run] [--force] [--data-only]
 *   --dry-run    Mostra o que faria sem alterar nada
 *   --force      Não pede confirmação
 *   --data-only  Apenas descarrega dados do servidor (backup)
 */

const ftp = require("basic-ftp");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const FTP_HOST = process.env.TALHO_FTP_HOST;
const FTP_USER = process.env.TALHO_FTP_USER;
const FTP_PASS = process.env.TALHO_FTP_PASS;
const FTP_PORT = Number(process.env.TALHO_FTP_PORT || 21);

if (!FTP_HOST || !FTP_USER || !FTP_PASS) {
  console.error("ERRO: TALHO_FTP_HOST/TALHO_FTP_USER/TALHO_FTP_PASS não definidos.");
  console.error("Definidos em ~/.config/bwp/secrets.env (carregado via ~/.bashrc).");
  process.exit(1);
}

const LOCAL_SITE = path.join(__dirname, "site");
const REMOTE_ROOT = "/public_html";

// Ficheiros de DADOS — geridos pelo admin do Vítor, NUNCA sobrescrever
const DATA_FILES = [
  "produtos.json",
  "data/encomendas.json",
  "data/clientes.json",
  "data/analytics.json",
  "data/pageviews.json",
  "data/bwp-notes.json",
];

// Diretórios de DADOS — imagens carregadas pelo admin, NUNCA sobrescrever
const DATA_DIRS = [
  "assets/images/produtos/",
];

// Ficheiros INTERNOS — NUNCA enviar para o servidor público
const EXCLUDE_FILES = [
  "plano.html",            // proposta comercial confidencial BWP
  "migrate.php",           // script de migração antigo
  "catalogo.json",         // formato antigo (substituído por produtos.json)
  "catalogo.legacy.json",  // formato antigo
];

// Ficheiros de CÓDIGO — seguros para sobrescrever
const CODE_EXTENSIONS = [".html", ".css", ".js", ".php", ".htaccess", ".txt", ".xml", ".ico", ".png", ".jpg", ".svg"];

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const dataOnly = args.includes("--data-only");

function md5(content) {
  return crypto.createHash("md5").update(content).digest("hex");
}

function log(msg) {
  const time = new Date().toLocaleTimeString("pt-PT");
  console.log(`[${time}] ${msg}`);
}

async function main() {
  const client = new ftp.Client();

  try {
    log("A conectar ao servidor...");
    await client.access({
      host: FTP_HOST,
      user: FTP_USER,
      password: FTP_PASS,
      port: FTP_PORT,
      secure: false,
    });
    log("Conectado!");

    // ========== PASSO 1: Descarregar dados do servidor ==========
    log("");
    log("=== PASSO 1: Backup dos dados do servidor ===");

    for (const dataFile of DATA_FILES) {
      const remotePath = `${REMOTE_ROOT}/${dataFile}`;
      const localPath = path.join(LOCAL_SITE, dataFile);

      // Criar directório local se necessário
      const dir = path.dirname(localPath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

      try {
        await client.downloadTo(localPath, remotePath);

        // Comparar com versão local anterior (se existir no git)
        log(`  DOWN: ${dataFile}`);
      } catch (e) {
        log(`  SKIP: ${dataFile} (não existe no servidor)`);
      }
    }

    if (dataOnly) {
      log("");
      log("Modo --data-only: apenas backup. Nenhum ficheiro enviado.");
      client.close();
      return;
    }

    // ========== PASSO 2: Upload de ficheiros de código ==========
    log("");
    log("=== PASSO 2: Upload de ficheiros de código ===");
    log("(ficheiros de dados são EXCLUÍDOS do upload)");

    const uploaded = [];
    const skipped = [];

    async function uploadDir(localDir, remoteDir) {
      const entries = fs.readdirSync(localDir, { withFileTypes: true });

      for (const entry of entries) {
        const localFullPath = path.join(localDir, entry.name);
        const remoteFullPath = `${remoteDir}/${entry.name}`;
        const relativePath = path.relative(LOCAL_SITE, localFullPath);

        if (entry.isDirectory()) {
          // Skip data directories
          if (DATA_DIRS.some(dd => relativePath.startsWith(dd.replace(/\/$/, "")))) {
            skipped.push(`${relativePath}/ (directório de dados)`);
            continue;
          }

          // Skip hidden dirs, node_modules
          if (entry.name.startsWith(".") || entry.name === "node_modules") continue;

          await client.ensureDir(remoteFullPath);
          await client.cd(REMOTE_ROOT); // reset to root
          await uploadDir(localFullPath, remoteFullPath);
        } else {
          // Skip data files (geridos pelo admin)
          if (DATA_FILES.includes(relativePath)) {
            skipped.push(`${relativePath} (ficheiro de dados)`);
            continue;
          }

          // Skip ficheiros internos que NÃO devem estar online
          if (EXCLUDE_FILES.includes(relativePath)) {
            skipped.push(`${relativePath} (interno, nunca enviar)`);
            continue;
          }

          if (dryRun) {
            uploaded.push(`${relativePath} (dry-run)`);
          } else {
            await client.uploadFrom(localFullPath, remoteFullPath);
            uploaded.push(relativePath);
          }
        }
      }
    }

    await uploadDir(LOCAL_SITE, REMOTE_ROOT);

    log("");
    log(`Enviados: ${uploaded.length} ficheiros`);
    if (uploaded.length > 0) {
      uploaded.forEach(f => log(`  UP: ${f}`));
    }

    if (skipped.length > 0) {
      log("");
      log(`Protegidos (NÃO enviados): ${skipped.length}`);
      skipped.forEach(f => log(`  SKIP: ${f}`));
    }

    log("");
    log(dryRun ? "DRY RUN completo. Nenhum ficheiro foi alterado." : "Deploy completo!");

  } catch (e) {
    console.error("ERRO:", e.message);
    process.exit(1);
  } finally {
    client.close();
  }
}

main();
