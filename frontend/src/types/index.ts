export interface Author {
  id: string;
  name: string;
  relationship: string | null;
  profile_picture_url: string | null;
  email: string | null;
  contact_number: string | null;
  description: string | null;
  birthday: string | null;
  verification_code: string | null;
  created_at: string;
}

export type ChannelContentType = "album" | "video";

export interface Channel {
  id: string;
  number: number;
  title: string;
  description: string | null;
  content_type: ChannelContentType;
  date: string | null;
  author_id: string | null;
  author: Author | null;
  thumbnail_url: string | null;
  created_at: string;
}

export type MediaFileType = "image" | "video";

export interface MediaFile {
  id: string;
  channel_id: string;
  storage_path: string;
  public_url: string;
  file_type: MediaFileType;
  display_order: number;
  created_at: string;
}

export type ChannelWithMedia = Channel & { media: MediaFile[] };

export interface Step {
  id: string;
  name: string;
  description_whole: string | null;
  created_at: string;
  step_items: StepItem[];
}

export interface StepItem {
  id: string;
  step_id: string;
  image_url: string | null;
  description: string | null;
  display_order: number;
}
