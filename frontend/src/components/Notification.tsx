import { Component } from 'solid-js';

interface NotificationProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Notification: Component<NotificationProps> = (props) => {
  return (
    <div class="fixed top-4 right-4 z-50 animate-slide-in">
      <div
        class={`px-6 py-4 rounded-lg shadow-lg flex items-center justify-between min-w-[300px] ${
          props.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}
      >
        <span>{props.message}</span>
        <button
          onClick={props.onClose}
          class="ml-4 text-white hover:text-gray-200 font-bold"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default Notification;

