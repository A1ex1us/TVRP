import { Component, createSignal } from 'solid-js';
import { ServiceType } from '../types';

interface AddServiceModalProps {
  tariffId: string;
  availableServiceTypes: ServiceType[];
  onClose: () => void;
  onSave: (serviceTypeId: number, parameterValue: number, parameterUnit: string) => void;
}

const AddServiceModal: Component<AddServiceModalProps> = (props) => {
  const [serviceTypeId, setServiceTypeId] = createSignal<number | null>(null);
  const [parameterValue, setParameterValue] = createSignal('');
  const [parameterUnit, setParameterUnit] = createSignal('');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    const value = parseFloat(parameterValue());
    if (serviceTypeId() !== null && !isNaN(value) && parameterUnit().trim()) {
      props.onSave(serviceTypeId()!, value, parameterUnit().trim());
      setServiceTypeId(null);
      setParameterValue('');
      setParameterUnit('');
    }
  };

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">Добавить услугу</h2>
        <form onSubmit={handleSubmit}>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Тип услуги
            </label>
            <select
              value={serviceTypeId()?.toString() || ''}
              onChange={(e) => setServiceTypeId(parseInt(e.currentTarget.value))}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Выберите тип услуги</option>
              {props.availableServiceTypes.map(st => (
                <option value={st.id}>{st.name}</option>
              ))}
            </select>
          </div>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Значение параметра
            </label>
            <input
              type="number"
              step="any"
              value={parameterValue()}
              onInput={(e) => setParameterValue(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Единица измерения
            </label>
            <input
              type="text"
              value={parameterUnit()}
              onInput={(e) => setParameterUnit(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="например: Мбит/с, минут, шт"
              required
            />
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
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddServiceModal;

