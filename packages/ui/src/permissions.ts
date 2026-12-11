/** Mirrors the UI-relevant dflow role rules; the API remains authoritative. */
export function permissions(role: string, stageOnly = false) {
  const member = ["owner", "admin", "developer"].includes(role);
  return {
    canWrite: member || role === "stage",
    canManageResources: member && !stageOnly,
    canDeploy: member && !stageOnly,
  };
}
