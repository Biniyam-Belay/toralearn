-- Migration: Add SM-2 Algorithm Fields to spaced_repetition_items
-- This migration adds the necessary columns for full SM-2 spaced repetition tracking

-- Add repetitions counter (successful reviews)
ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS repetitions INTEGER DEFAULT 0 NOT NULL;

-- Add last reviewed timestamp
ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS last_reviewed_at TIMESTAMP;

-- Add total reviews counter
ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0 NOT NULL;

-- Add response distribution counters
ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS easy_count INTEGER DEFAULT 0 NOT NULL;

ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS good_count INTEGER DEFAULT 0 NOT NULL;

ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS hard_count INTEGER DEFAULT 0 NOT NULL;

ALTER TABLE spaced_repetition_items 
ADD COLUMN IF NOT EXISTS again_count INTEGER DEFAULT 0 NOT NULL;

-- Update existing cards to have default values
UPDATE spaced_repetition_items
SET 
  repetitions = 0,
  total_reviews = 0,
  easy_count = 0,
  good_count = 0,
  hard_count = 0,
  again_count = 0
WHERE repetitions IS NULL;

-- Optional: Update interval default for new cards
-- (Existing cards already have interval, this is for new inserts)
ALTER TABLE spaced_repetition_items 
ALTER COLUMN interval SET DEFAULT 0;

COMMENT ON COLUMN spaced_repetition_items.repetitions IS 'Number of successful consecutive reviews (resets to 0 on failure)';
COMMENT ON COLUMN spaced_repetition_items.last_reviewed_at IS 'Timestamp of last review';
COMMENT ON COLUMN spaced_repetition_items.total_reviews IS 'Total number of times this card has been reviewed';
COMMENT ON COLUMN spaced_repetition_items.easy_count IS 'Number of times user rated this card as Easy (5)';
COMMENT ON COLUMN spaced_repetition_items.good_count IS 'Number of times user  rated this card as Good (4)';
COMMENT ON COLUMN spaced_repetition_items.hard_count IS 'Number of times user rated this card as Hard (3)';
COMMENT ON COLUMN spaced_repetition_items.again_count IS 'Number of times user rated this card as Again (0)';
