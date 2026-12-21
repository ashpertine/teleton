export const groupKey = 'group-';

export function getRoomName(groupId: number) {
  return `${groupKey}${groupId}`;
}
