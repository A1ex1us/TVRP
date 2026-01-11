import { FastifyInstance } from 'fastify';
import { v4 as uuidv4 } from 'uuid';
import pool from '../db/index';
import { CreateServiceRequest, MoveServiceRequest } from '../types';

export default async function serviceRoutes(fastify: FastifyInstance) {
  // Создать услугу
  fastify.post<{ Body: CreateServiceRequest }>('/services', async (request, reply) => {
    try {
      const { tariffId, serviceTypeId, parameterValue, parameterUnit } = request.body;

      // Проверка существования тарифа
      const tariffCheck = await pool.query('SELECT id FROM tariffs WHERE id = $1', [tariffId]);
      if (tariffCheck.rows.length === 0) {
        return reply.status(404).send({ error: 'Тариф не найден' });
      }

      // Проверка существования типа услуги
      const typeCheck = await pool.query('SELECT id FROM service_types WHERE id = $1', [serviceTypeId]);
      if (typeCheck.rows.length === 0) {
        return reply.status(404).send({ error: 'Тип услуги не найден' });
      }

      // Проверка на дубликат услуги того же типа в тарифе
      const duplicateCheck = await pool.query(
        'SELECT id FROM services WHERE tariff_id = $1 AND service_type_id = $2',
        [tariffId, serviceTypeId]
      );

      if (duplicateCheck.rows.length > 0) {
        return reply.status(400).send({ 
          error: 'В данном тарифе уже присутствует услуга этого типа' 
        });
      }

      const id = uuidv4();
      await pool.query(
        'INSERT INTO services (id, tariff_id, service_type_id, parameter_value, parameter_unit) VALUES ($1, $2, $3, $4, $5)',
        [id, tariffId, serviceTypeId, parameterValue, parameterUnit]
      );

      const result = await pool.query(`
        SELECT 
          s.id,
          s.tariff_id as "tariffId",
          s.service_type_id as "serviceTypeId",
          st.name as "serviceTypeName",
          s.parameter_value as "parameterValue",
          s.parameter_unit as "parameterUnit"
        FROM services s
        JOIN service_types st ON s.service_type_id = st.id
        WHERE s.id = $1
      `, [id]);

      return reply.status(201).send(result.rows[0]);
    } catch (error: any) {
      fastify.log.error(error);
      if (error.code === '23505') { // Unique violation
        return reply.status(400).send({ 
          error: 'В данном тарифе уже присутствует услуга этого типа' 
        });
      }
      return reply.status(500).send({ error: 'Ошибка при создании услуги' });
    }
  });

  // Удалить услугу
  fastify.delete<{ Params: { id: string } }>('/services/:id', async (request, reply) => {
    try {
      const { id } = request.params;

      const result = await pool.query('DELETE FROM services WHERE id = $1 RETURNING id', [id]);

      if (result.rows.length === 0) {
        return reply.status(404).send({ error: 'Услуга не найдена' });
      }

      return reply.status(204).send();
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при удалении услуги' });
    }
  });

  // Переместить услугу в другой тариф
  fastify.post<{ Body: MoveServiceRequest }>('/services/move', async (request, reply) => {
    try {
      const { serviceId, targetTariffId } = request.body;

      // Проверка существования услуги
      const serviceCheck = await pool.query(
        'SELECT tariff_id, service_type_id FROM services WHERE id = $1',
        [serviceId]
      );

      if (serviceCheck.rows.length === 0) {
        return reply.status(404).send({ error: 'Услуга не найдена' });
      }

      const { service_type_id } = serviceCheck.rows[0];

      // Проверка существования целевого тарифа
      const tariffCheck = await pool.query('SELECT id FROM tariffs WHERE id = $1', [targetTariffId]);
      if (tariffCheck.rows.length === 0) {
        return reply.status(404).send({ error: 'Целевой тариф не найден' });
      }

      // Проверка на дубликат услуги того же типа в целевом тарифе
      const duplicateCheck = await pool.query(
        'SELECT id FROM services WHERE tariff_id = $1 AND service_type_id = $2',
        [targetTariffId, service_type_id]
      );

      if (duplicateCheck.rows.length > 0) {
        return reply.status(400).send({ 
          error: 'В целевом тарифе уже присутствует услуга этого типа' 
        });
      }

      // Перемещение услуги
      await pool.query(
        'UPDATE services SET tariff_id = $1 WHERE id = $2',
        [targetTariffId, serviceId]
      );

      const result = await pool.query(`
        SELECT 
          s.id,
          s.tariff_id as "tariffId",
          s.service_type_id as "serviceTypeId",
          st.name as "serviceTypeName",
          s.parameter_value as "parameterValue",
          s.parameter_unit as "parameterUnit"
        FROM services s
        JOIN service_types st ON s.service_type_id = st.id
        WHERE s.id = $1
      `, [serviceId]);

      return reply.send(result.rows[0]);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Ошибка при перемещении услуги' });
    }
  });
}

