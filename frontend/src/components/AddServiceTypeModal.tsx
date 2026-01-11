import { Component, createSignal } from 'solid-js';

interface AddServiceTypeModalProps {
  onClose: () => void;
  onSave: (name: string) => void;
}

const AddServiceTypeModal: Component<AddServiceTypeModalProps> = (props) => {
  const [name, setName] = createSignal('');

  const handleSubmit = (e: Event) => {
    e.preventDefault();
    if (name().trim()) {
      props.onSave(name().trim());
      setName('');
    }
  };

  return (
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 class="text-xl font-bold mb-4">Добавить тип услуги</h2>
        <form onSubmit={handleSubmit}>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Наименование типа услуги
            </label>
            <input
              type="text"
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="например: Роуминг, Видеозвонки"
              required
              autofocus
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

export default AddServiceTypeModal;

