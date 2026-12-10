import { localNotificationScheduler } from '@/data/localNotificationScheduler';

export type LocalNotificationDestination = 'learn';
export type LocalNotificationInteraction = Readonly<{
  destination: LocalNotificationDestination;
  interactionId: string;
}>;

type Scheduler = {
  addResponseListener(listener: (interaction: LocalNotificationInteraction | null) => void): { remove(): void };
  getLastResponse(): Promise<LocalNotificationInteraction | null>;
  clearLastResponse(): Promise<void>;
};

export function createLocalNotificationNavigationService(scheduler: Scheduler) {
  function subscribe(onNavigate: (destination: LocalNotificationDestination) => void): () => void {
    let active = true;
    const handledInteractionIds = new Set<string>();
    const MAX_HANDLED_INTERACTIONS = 50;
    let latestLiveInteractionId: string | null = null;

    const deliver = (interaction: LocalNotificationInteraction | null) => {
      if (
        !active || !interaction || interaction.destination !== 'learn' ||
        typeof interaction.interactionId !== 'string' || !interaction.interactionId.trim()
      ) return;
      if (handledInteractionIds.has(interaction.interactionId)) return;
      handledInteractionIds.add(interaction.interactionId);
      if (handledInteractionIds.size > MAX_HANDLED_INTERACTIONS) {
        const oldestInteractionId = handledInteractionIds.values().next().value;
        if (oldestInteractionId !== undefined) handledInteractionIds.delete(oldestInteractionId);
      }
      onNavigate(interaction.destination);
    };

    const subscription = scheduler.addResponseListener((interaction) => {
      if (interaction && typeof interaction.interactionId === 'string') {
        latestLiveInteractionId = interaction.interactionId;
      }
      deliver(interaction);
    });
    void scheduler.getLastResponse().then((interaction) => {
      if (!active || !interaction) return;
      deliver(interaction);
      // A newer live tap may have replaced the OS last-response value while
      // the cold-start lookup was pending. Do not clear that newer response.
      if (!latestLiveInteractionId || latestLiveInteractionId === interaction.interactionId) {
        void scheduler.clearLastResponse().catch(() => undefined);
      }
    }).catch(() => undefined);

    return () => {
      active = false;
      subscription.remove();
    };
  }

  return { subscribe };
}

const service = createLocalNotificationNavigationService(localNotificationScheduler);
export const subscribeToLocalNotificationNavigation = service.subscribe;
