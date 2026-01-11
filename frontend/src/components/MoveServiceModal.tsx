import { Component, createSignal } from 'solid-js';
import { Service, Tariff } from '../types';

interface MoveServiceModalProps {
  service: Service;
  sourceTariffId: string;
  allTariffs: Tariff[];
  onClose: () => void;
  onMove: (targetTariffId: string) => void;
}

const MoveServiceModal: Component<MoveServiceModalProps> = (props) => {
  const [targetTariffId, setTargetTariffId] = createSignal<string>('');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    if (targetTariffId()) {
      props.onMove(targetTariffId());
    }
  };

  const availableTariffs = () => {
    return props.allTariffs.filter(t => {
      // Исключаем тарифы, где уже есть услуга такого типа
      return !t.services.some(s => s.serviceTypeId === props.service.serviceTypeId);
    });
  };

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">Переместить услугу</h2>
        <div class="mb-4">
          <p class="text-sm text-gray-600 mb-2">
            Услуга: <strong>{props.service.serviceTypeName}</strong>
          </p>
          <p class="text-sm text-gray-600">
            Параметр: {props.service.parameterValue} {props.service.parameterUnit}
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Выберите целевой тариф
            </label>
            <select
              value={targetTariffId()}
              onChange={(e) => setTargetTariffId(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Выберите тариф</option>
              {availableTariffs().map(tariff => (
                <option value={tariff.id}>{tariff.name}</option>
              ))}
            </select>
            {availableTariffs().length === 0 && (
              <p class="text-sm text-red-600 mt-2">
                Нет доступных тарифов для перемещения (во всех тарифах уже есть услуга этого типа)
              </p>
            )}
          </div>
          <div class="flex gap-2 justify-end">
            <button
              type="button"
              onClick={props.onClose}
              class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={availableTariffs().length === 0}
              class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Переместить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MoveServiceModal;

