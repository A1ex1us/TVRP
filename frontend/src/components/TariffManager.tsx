import { Component, createSignal, onMount, Show } from 'solid-js';
import { Tariff, Service, ServiceType } from '../types';
import { tariffsApi } from '../api/tariffs';
import { servicesApi } from '../api/services';
import { serviceTypesApi } from '../api/serviceTypes';
import TariffCard from './TariffCard';
import AddTariffModal from './AddTariffModal';
import AddServiceTypeModal from './AddServiceTypeModal';
import Notification from './Notification';

const TariffManager: Component = () => {
  const [tariffs, setTariffs] = createSignal<Tariff[]>([]);
  const [serviceTypes, setServiceTypes] = createSignal<ServiceType[]>([]);
  const [showAddTariff, setShowAddTariff] = createSignal(false);
  const [showAddServiceType, setShowAddServiceType] = createSignal(false);
  const [notification, setNotification] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
  const [editingTariffId, setEditingTariffId] = createSignal<string | null>(null);

  const loadData = async () => {
    try {
      const [tariffsData, typesData] = await Promise.all([
        tariffsApi.getAll(),
        serviceTypesApi.getAll(),
      ]);
      setTariffs(tariffsData);
      setServiceTypes(typesData);
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при загрузке данных', 'error');
    }
  };

  onMount(() => {
    loadData();
  });

  const showNotification = (message: string, type: 'success' | 'error') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleAddTariff = async (name: string) => {
    try {
      const newTariff = await tariffsApi.create(name);
      setTariffs([...tariffs(), newTariff]);
      setShowAddTariff(false);
      showNotification('Тариф успешно добавлен', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при добавлении тарифа', 'error');
    }
  };

  const handleUpdateTariff = async (id: string, name: string) => {
    try {
      await tariffsApi.update(id, name);
      setTariffs(tariffs().map(t => t.id === id ? { ...t, name } : t));
      setEditingTariffId(null);
      showNotification('Тариф успешно обновлен', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при обновлении тарифа', 'error');
    }
  };

  const handleDeleteTariff = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот тариф?')) {
      return;
    }
    try {
      await tariffsApi.delete(id);
      setTariffs(tariffs().filter(t => t.id !== id));
      showNotification('Тариф успешно удален', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при удалении тарифа', 'error');
    }
  };

  const handleAddService = async (
    tariffId: string,
    serviceTypeId: number,
    parameterValue: number,
    parameterUnit: string
  ) => {
    try {
      const newService = await servicesApi.create(tariffId, serviceTypeId, parameterValue, parameterUnit);
      setTariffs(tariffs().map(t => 
        t.id === tariffId 
          ? { ...t, services: [...t.services, newService] }
          : t
      ));
      showNotification('Услуга успешно добавлена', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при добавлении услуги', 'error');
    }
  };

  const handleDeleteService = async (serviceId: string, tariffId: string) => {
    try {
      await servicesApi.delete(serviceId);
      setTariffs(tariffs().map(t =>
        t.id === tariffId
          ? { ...t, services: t.services.filter(s => s.id !== serviceId) }
          : t
      ));
      showNotification('Услуга успешно удалена', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при удалении услуги', 'error');
    }
  };

  const handleMoveService = async (serviceId: string, sourceTariffId: string, targetTariffId: string) => {
    try {
      const movedService = await servicesApi.move(serviceId, targetTariffId);
      setTariffs(tariffs().map(t => {
        if (t.id === sourceTariffId) {
          return { ...t, services: t.services.filter(s => s.id !== serviceId) };
        }
        if (t.id === targetTariffId) {
          return { ...t, services: [...t.services, movedService] };
        }
        return t;
      }));
      showNotification('Услуга успешно перемещена', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при перемещении услуги', 'error');
    }
  };

  const handleAddServiceType = async (name: string) => {
    try {
      const newType = await serviceTypesApi.create(name);
      setServiceTypes([...serviceTypes(), newType]);
      setShowAddServiceType(false);
      showNotification('Тип услуги успешно добавлен', 'success');
    } catch (error: any) {
      showNotification(error.message || 'Ошибка при добавлении типа услуги', 'error');
    }
  };

  return (
    <div>
      <div class="mb-6 flex gap-4">
        <button
          onClick={() => setShowAddTariff(true)}
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Добавить тариф
        </button>
        <button
          onClick={() => setShowAddServiceType(true)}
          class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          Добавить тип услуги
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tariffs().map(tariff => (
          <TariffCard
            tariff={tariff}
            serviceTypes={serviceTypes()}
            allTariffs={tariffs()}
            isEditing={editingTariffId() === tariff.id}
            onEdit={() => setEditingTariffId(tariff.id)}
            onCancelEdit={() => setEditingTariffId(null)}
            onUpdate={handleUpdateTariff}
            onDelete={handleDeleteTariff}
            onAddService={handleAddService}
            onDeleteService={handleDeleteService}
            onMoveService={handleMoveService}
          />
        ))}
      </div>

      <Show when={tariffs().length === 0}>
        <div class="text-center py-12 text-gray-500">
          Тарифы не найдены. Добавьте первый тариф.
        </div>
      </Show>

      <Show when={showAddTariff()}>
        <AddTariffModal
          onClose={() => setShowAddTariff(false)}
          onSave={handleAddTariff}
        />
      </Show>

      <Show when={showAddServiceType()}>
        <AddServiceTypeModal
          onClose={() => setShowAddServiceType(false)}
          onSave={handleAddServiceType}
        />
      </Show>

      <Show when={notification()}>
        <Notification
          message={notification()!.message}
          type={notification()!.type}
          onClose={() => setNotification(null)}
        />
      </Show>
    </div>
  );
};

export default TariffManager;

