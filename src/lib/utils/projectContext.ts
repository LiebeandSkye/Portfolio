export const getProjectTechSummary = (project?: { tech?: string[]; tags?: string[] } | null): string => {
	if (!project) return '';

	const tech =
		Array.isArray(project.tech) && project.tech.length > 0 ? project.tech : project.tags;

	return Array.isArray(tech) ? tech.join(', ') : '';
};
