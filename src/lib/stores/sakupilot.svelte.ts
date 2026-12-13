class SakuPilotStore {
	isOpen = $state(false);
	hasMounted = $state(false);

	openChat = () => {
		this.hasMounted = true;
		this.isOpen = true;
	};

	closeChat = () => {
		this.isOpen = false;
	};
}

export const sakuPilotStore = new SakuPilotStore();
