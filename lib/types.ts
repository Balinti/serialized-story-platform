export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
}

export interface Serial {
  id: string;
  creator_id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_path: string | null;
  ai_disclosure: boolean;
  content_labels: string[];
  is_18_plus: boolean;
  created_at: string;
  updated_at: string;
}

export interface Season {
  id: string;
  serial_id: string;
  title: string;
  order_index: number;
  created_at: string;
}

export interface Episode {
  id: string;
  serial_id: string;
  season_id: string | null;
  slug: string;
  title: string;
  body_md: string;
  status: 'draft' | 'published';
  publish_at: string | null;
  is_members_only: boolean;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface ReadingProgress {
  id: string;
  user_id: string;
  episode_id: string;
  finished_at: string | null;
  last_read_at: string;
  created_at: string;
  updated_at: string;
}

export interface ReaderNote {
  id: string;
  user_id: string;
  episode_id: string;
  body: string;
  created_at: string;
}

export interface Follow {
  id: string;
  user_id: string;
  serial_id: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  price_id: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface DemoSerial {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_path: string | null;
  ai_disclosure: boolean;
  content_labels: string[];
  is_18_plus: boolean;
  episodes: DemoEpisode[];
}

export interface DemoEpisode {
  id: string;
  slug: string;
  title: string;
  body_md: string;
  order_index: number;
}
