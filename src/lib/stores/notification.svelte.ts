export type NotificationType = 'info' | 'success' | 'error' | 'warning';

export interface NotificationItem {
	id: number;
	message: string;
	type: NotificationType;
	duration: number;
}

class NotificationStore {
	notifications = $state<NotificationItem[]>([]);

	addNotification = (
		message: string,
		type: NotificationType = 'info',
		duration = 4200
	) => {
		const id = Date.now() + Math.random();
		this.notifications = [...this.notifications, { id, message, type, duration }];
	};

	removeNotification = (id: number) => {
		this.notifications = this.notifications.filter((n) => n.id !== id);
	};
}

export const notificationStore = new NotificationStore();
