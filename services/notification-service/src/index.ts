export interface NotificationMessage {
  to: string;
  channel: 'email' | 'whatsapp' | 'push';
  title: string;
  body: string;
}

export async function sendNotification(message: NotificationMessage): Promise<void> {
  console.log('notification.queued', message);
}
