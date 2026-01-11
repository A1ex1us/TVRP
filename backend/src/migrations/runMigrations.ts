import { Pool } from 'pg';

export async function runMigrations(pool: Pool): Promise<void> {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Создание таблицы типов услуг
    await client.query(`
      CREATE TABLE IF NOT EXISTS service_types (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Создание таблицы тарифов
    await client.query(`
      CREATE TABLE IF NOT EXISTS tariffs (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Создание таблицы услуг
    await client.query(`
      CREATE TABLE IF NOT EXISTS services (
        id VARCHAR(255) PRIMARY KEY,
        tariff_id VARCHAR(255) NOT NULL REFERENCES tariffs(id) ON DELETE CASCADE,
        service_type_id INTEGER NOT NULL REFERENCES service_types(id) ON DELETE CASCADE,
        parameter_value NUMERIC NOT NULL,
        parameter_unit VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(tariff_id, service_type_id)
      )
    `);

    // Вставка начальных типов услуг
    await client.query(`
      INSERT INTO service_types (name) 
      VALUES 
        ('Интернет'),
        ('Звонки'),
        ('SMS'),
        ('Мобильный интернет')
      ON CONFLICT (name) DO NOTHING
    `);

    await client.query('COMMIT');
    console.log('✓ Миграция базы данных выполнена успешно');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('✗ Ошибка миграции:', error);
    throw error;
  } finally {
    client.release();
  }
}

