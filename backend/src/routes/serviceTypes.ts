import { FastifyInstance } from 'fastify';
import pool from '../db/index';
import { CreateServiceTypeRequest } from '../types';

export default async function serviceTypeRoutes(fastify: FastifyInstance) {
  // Получить все типы услуг
  fastify.get('/service-types', async (request, reply) => {
    try {
      const result = await pool.query('SELECT id, name FROM service_types ORDER BY name');
      return reply.send(result.rows);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при получении типов услуг' });
    }
  });

  // Создать тип услуги
  fastify.post<{ Body: CreateServiceTypeRequest }>('/service-types', async (request, reply) => {
    try {
      const { name } = request.body;

      if (!name || name.trim() === '') {
        return reply.status(400).send({ error: 'Наименование типа услуги обязательно' });
      }

      const result = await pool.query(
        'INSERT INTO service_types (name) VALUES ($1) RETURNING id, name',
        [name.trim()]
      );

      return reply.status(201).send(result.rows[0]);
    } catch (error: any) {
      fastify.log.error(error);
      if (error.code === '23505') { // Unique violation
        return reply.status(400).send({ error: 'Тип услуги с таким наименованием уже существует' });
      }
      return reply.status(500).send({ error: 'Ошибка при создании типа услуги' });
    }
  });
}

