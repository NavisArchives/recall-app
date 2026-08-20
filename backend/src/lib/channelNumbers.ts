// Numbers the display reserves for its own pages, so they can never be claimed
// by a content channel: 00 overview, 10 social, 11 guides, 98 home, 99 admin.
export const RESERVED_CHANNEL_NUMBERS = new Set([0, 10, 11, 98, 99]);
