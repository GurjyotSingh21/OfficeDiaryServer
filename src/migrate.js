import fs from 'fs';
import path from 'path';

const runMigrations = async () => {
  try {
    // Migrations folder path
    const migrationsPath = path.join(process.cwd(), 'migrations');
    
    // Folder me saari files read karo aur sort karo (alphabetical / numerical order)
    const files = fs.readdirSync(migrationsPath).sort();

    for (const file of files) {
      if (file.endsWith('.js')) {
        const migrationPath = path.join(migrationsPath, file);
        const migration = await import(migrationPath);
        console.log(`Running migration: ${file}`);
        await migration.up();
        console.log(`Migration completed: ${file}`);
      }
    }

    console.log("All migrations ran successfully");
    process.exit(0);
  } catch (err) {
    console.error("Migration runner error:", err);
    process.exit(1);
  }
};

// Run migrations
runMigrations();
