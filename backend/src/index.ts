import Fastify from 'fastify';
import cors from '@fastify/cors';
import pool from './db/index';
import tariffRoutes from './routes/tariffs';
import serviceRoutes from './routes/services';
import serviceTypeRoutes from './routes/serviceTypes';

const fastify = Fastify({
  logger: true
});

// Регистрация CORS
fastify.register(cors, {
  origin: true
});

// Регистрация маршрутов
fastify.register(tariffRoutes);
fastify.register(serviceRoutes);
fastify.register(serviceTypeRoutes);

// Проверка подключения к БД
async function start() {
  try {
    // Проверка подключения к БД
    await pool.query('SELECT 1');
    console.log('Подключение к базе данных установлено');

    const port = parseInt(process.env.PORT || '3001', 10);
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Сервер запущен на порту ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();

