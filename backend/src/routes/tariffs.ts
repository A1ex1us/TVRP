import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import pool from '../db/index';
import { CreateTariffRequest, UpdateTariffRequest } from '../types';

export default async function tariffRoutes(fastify: FastifyInstance) {
  // Получить все тарифы с услугами
  fastify.get('/tariffs', async (request, reply) => {
    try {
      const tariffsResult = await pool.query(`
        SELECT id, name FROM tariffs ORDER BY created_at DESC
      `);

      const tariffs = await Promise.all(
        tariffsResult.rows.map(async (tariff) => {
          const servicesResult = await pool.query(`
            SELECT 
              s.id,
              s.tariff_id as "tariffId",
              s.service_type_id as "serviceTypeId",
              st.name as "serviceTypeName",
              s.parameter_value as "parameterValue",
              s.parameter_unit as "parameterUnit"
            FROM services s
            JOIN service_types st ON s.service_type_id = st.id
            WHERE s.tariff_id = $1
            ORDER BY st.name
          `, [tariff.id]);

          return {
            id: tariff.id,
            name: tariff.name,
            services: servicesResult.rows
          };
        })
      );

      return reply.send(tariffs);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при получении тарифов' });
    }
  });

  // Создать тариф
  fastify.post<{ Body: CreateTariffRequest }>('/tariffs', async (request, reply) => {
    try {
      const { name } = request.body;
      
      if (!name || name.trim() === '') {
        return reply.status(400).send({ error: 'Наименование тарифа обязательно' });
      }

      const id = uuidv4();
      await pool.query(
        'INSERT INTO tariffs (id, name) VALUES ($1, $2)',
        [id, name.trim()]
      );

      return reply.status(201).send({ id, name: name.trim(), services: [] });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при создании тарифа' });
    }
  });

  // Обновить тариф
  fastify.put<{ Params: { id: string }; Body: UpdateTariffRequest }>('/tariffs/:id', async (request, reply) => {
    try {
      const { id } = request.params;
      const { name } = request.body;

      if (!name || name.trim() === '') {
        return reply.status(400).send({ error: 'Наименование тарифа обязательно' });
      }

      const result = await pool.query(
        'UPDATE tariffs SET name = $1 WHERE id = $2 RETURNING id, name',
        [name.trim(), id]
      );

      if (result.rows.length === 0) {
        return reply.status(404).send({ error: 'Тариф не найден' });
      }

      return reply.send(result.rows[0]);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при обновлении тарифа' });
    }
  });

  // Удалить тариф
  fastify.delete<{ Params: { id: string } }>('/tariffs/:id', async (request, reply) => {
    try {
      const { id } = request.params;

      const result = await pool.query('DELETE FROM tariffs WHERE id = $1 RETURNING id', [id]);

      if (result.rows.length === 0) {
        return reply.status(404).send({ error: 'Тариф не найден' });
      }

      return reply.status(204).send();
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при удалении тарифа' });
    }
  });
}

