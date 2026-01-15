-- Serialized Story Platform Row Level Security Policies
-- Run this migration after schema.sql

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE serials ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE reader_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
-- Users can read their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Profile is created via trigger, no insert policy needed for users

-- SERIALS POLICIES
-- Public can read all serials (metadata)
DROP POLICY IF EXISTS "Anyone can view serials" ON serials;
CREATE POLICY "Anyone can view serials" ON serials
  FOR SELECT
  USING (true);

-- Creators can insert their own serials
DROP POLICY IF EXISTS "Creators can insert own serials" ON serials;
CREATE POLICY "Creators can insert own serials" ON serials
  FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Creators can update their own serials
DROP POLICY IF EXISTS "Creators can update own serials" ON serials;
CREATE POLICY "Creators can update own serials" ON serials
  FOR UPDATE
  USING (auth.uid() = creator_id);

-- Creators can delete their own serials
DROP POLICY IF EXISTS "Creators can delete own serials" ON serials;
CREATE POLICY "Creators can delete own serials" ON serials
  FOR DELETE
  USING (auth.uid() = creator_id);

-- SEASONS POLICIES
-- Public can read all seasons
DROP POLICY IF EXISTS "Anyone can view seasons" ON seasons;
CREATE POLICY "Anyone can view seasons" ON seasons
  FOR SELECT
  USING (true);

-- Creators can insert seasons for their serials
DROP POLICY IF EXISTS "Creators can insert seasons" ON seasons;
CREATE POLICY "Creators can insert seasons" ON seasons
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- Creators can update seasons for their serials
DROP POLICY IF EXISTS "Creators can update seasons" ON seasons;
CREATE POLICY "Creators can update seasons" ON seasons
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- Creators can delete seasons for their serials
DROP POLICY IF EXISTS "Creators can delete seasons" ON seasons;
CREATE POLICY "Creators can delete seasons" ON seasons
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- EPISODES POLICIES
-- Public can read published episodes where publish_at is null or in the past
DROP POLICY IF EXISTS "Anyone can view published episodes" ON episodes;
CREATE POLICY "Anyone can view published episodes" ON episodes
  FOR SELECT
  USING (
    status = 'published' AND (publish_at IS NULL OR publish_at <= NOW())
    OR
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- Creators can insert episodes for their serials
DROP POLICY IF EXISTS "Creators can insert episodes" ON episodes;
CREATE POLICY "Creators can insert episodes" ON episodes
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- Creators can update episodes for their serials
DROP POLICY IF EXISTS "Creators can update episodes" ON episodes;
CREATE POLICY "Creators can update episodes" ON episodes
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- Creators can delete episodes for their serials
DROP POLICY IF EXISTS "Creators can delete episodes" ON episodes;
CREATE POLICY "Creators can delete episodes" ON episodes
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM serials
      WHERE serials.id = serial_id AND serials.creator_id = auth.uid()
    )
  );

-- READING PROGRESS POLICIES
-- Users can view their own reading progress
DROP POLICY IF EXISTS "Users can view own reading progress" ON reading_progress;
CREATE POLICY "Users can view own reading progress" ON reading_progress
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own reading progress
DROP POLICY IF EXISTS "Users can insert own reading progress" ON reading_progress;
CREATE POLICY "Users can insert own reading progress" ON reading_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own reading progress
DROP POLICY IF EXISTS "Users can update own reading progress" ON reading_progress;
CREATE POLICY "Users can update own reading progress" ON reading_progress
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own reading progress
DROP POLICY IF EXISTS "Users can delete own reading progress" ON reading_progress;
CREATE POLICY "Users can delete own reading progress" ON reading_progress
  FOR DELETE
  USING (auth.uid() = user_id);

-- READER NOTES POLICIES
-- Users can view their own notes
DROP POLICY IF EXISTS "Users can view own notes" ON reader_notes;
CREATE POLICY "Users can view own notes" ON reader_notes
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own notes
DROP POLICY IF EXISTS "Users can insert own notes" ON reader_notes;
CREATE POLICY "Users can insert own notes" ON reader_notes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own notes
DROP POLICY IF EXISTS "Users can update own notes" ON reader_notes;
CREATE POLICY "Users can update own notes" ON reader_notes
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can delete their own notes
DROP POLICY IF EXISTS "Users can delete own notes" ON reader_notes;
CREATE POLICY "Users can delete own notes" ON reader_notes
  FOR DELETE
  USING (auth.uid() = user_id);

-- FOLLOWS POLICIES
-- Users can view their own follows
DROP POLICY IF EXISTS "Users can view own follows" ON follows;
CREATE POLICY "Users can view own follows" ON follows
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own follows
DROP POLICY IF EXISTS "Users can insert own follows" ON follows;
CREATE POLICY "Users can insert own follows" ON follows
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own follows
DROP POLICY IF EXISTS "Users can delete own follows" ON follows;
CREATE POLICY "Users can delete own follows" ON follows
  FOR DELETE
  USING (auth.uid() = user_id);

-- SUBSCRIPTIONS POLICIES
-- Users can view their own subscription
DROP POLICY IF EXISTS "Users can view own subscription" ON subscriptions;
CREATE POLICY "Users can view own subscription" ON subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Service role can manage subscriptions (for webhooks)
-- Note: This is handled by using the service role key in API routes
