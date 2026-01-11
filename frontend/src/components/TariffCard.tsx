import { Component, createSignal, Show } from 'solid-js';
import { Tariff, Service, ServiceType } from '../types';
import AddServiceModal from './AddServiceModal';
import MoveServiceModal from './MoveServiceModal';

interface TariffCardProps {
  tariff: Tariff;
  serviceTypes: ServiceType[];
  allTariffs: Tariff[];
  isEditing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onUpdate: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onAddService: (tariffId: string, serviceTypeId: number, parameterValue: number, parameterUnit: string) => void;
  onDeleteService: (serviceId: string, tariffId: string) => void;
  onMoveService: (serviceId: string, sourceTariffId: string, targetTariffId: string) => void;
}

const TariffCard: Component<TariffCardProps> = (props) => {
  const [editingName, setEditingName] = createSignal(props.tariff.name);
  const [showAddService, setShowAddService] = createSignal(false);
  const [movingService, setMovingService] = createSignal<Service | null>(null);

  const handleSave = () => {
    if (editingName().trim()) {
      props.onUpdate(props.tariff.id, editingName().trim());
    }
  };

  const availableServiceTypes = () => {
    const usedTypeIds = new Set(props.tariff.services.map(s => s.serviceTypeId));
    return props.serviceTypes.filter(st => !usedTypeIds.has(st.id));
  };

  return (
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="mb-4">
        <Show
          when={props.isEditing}
          fallback={
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-xl font-semibold text-gray-900">{props.tariff.name}</h3>
                <p class="text-sm text-gray-500 mt-1">ID: {props.tariff.id}</p>
              </div>
              <div class="flex gap-2">
                <button
                  onClick={props.onEdit}
                  class="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                >
                  Редактировать
                </button>
                <button
                  onClick={() => props.onDelete(props.tariff.id)}
                  class="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                  Удалить
                </button>
              </div>
            </div>
          }
        >
          <div class="flex gap-2 items-center">
            <input
              type="text"
              value={editingName()}
              onInput={(e) => setEditingName(e.currentTarget.value)}
              class="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSave}
              class="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Сохранить
            </button>
            <button
              onClick={() => {
                setEditingName(props.tariff.name);
                props.onCancelEdit();
              }}
              class="px-3 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Отмена
            </button>
          </div>
        </Show>
      </div>

      <div class="mb-4">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-medium text-gray-700">Услуги:</h4>
          <Show when={availableServiceTypes().length > 0}>
            <button
              onClick={() => setShowAddService(true)}
              class="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700"
            >
              + Добавить
            </button>
          </Show>
        </div>

        <Show
          when={props.tariff.services.length > 0}
          fallback={
            <p class="text-sm text-gray-500 italic">Нет услуг</p>
          }
        >
          <div class="space-y-2">
            {props.tariff.services.map(service => (
              <div
                class="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200"
              >
                <div class="flex-1">
                  <div class="font-medium text-sm text-gray-900">{service.serviceTypeName}</div>
                  <div class="text-xs text-gray-600">
                    {service.parameterValue} {service.parameterUnit}
                  </div>
                  <div class="text-xs text-gray-400">ID: {service.id}</div>
                </div>
                <div class="flex gap-1">
                  <button
                    onClick={() => setMovingService(service)}
                    class="px-2 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700"
                    title="Переместить"
                  >
                    →
                  </button>
                  <button
                    onClick={() => props.onDeleteService(service.id, props.tariff.id)}
                    class="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700"
                    title="Удалить"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Show>
      </div>

      <Show when={showAddService()}>
        <AddServiceModal
          tariffId={props.tariff.id}
          availableServiceTypes={availableServiceTypes()}
          onClose={() => setShowAddService(false)}
          onSave={(serviceTypeId, parameterValue, parameterUnit) => {
            props.onAddService(props.tariff.id, serviceTypeId, parameterValue, parameterUnit);
            setShowAddService(false);
          }}
        />
      </Show>

      <Show when={movingService()}>
        <MoveServiceModal
          service={movingService()!}
          sourceTariffId={props.tariff.id}
          allTariffs={props.allTariffs.filter(t => t.id !== props.tariff.id)}
          onClose={() => setMovingService(null)}
          onMove={(targetTariffId) => {
            props.onMoveService(movingService()!.id, props.tariff.id, targetTariffId);
            setMovingService(null);
          }}
        />
      </Show>
    </div>
  );
};

export default TariffCard;

