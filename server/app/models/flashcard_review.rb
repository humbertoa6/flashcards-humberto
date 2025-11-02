class FlashcardReview < ApplicationRecord
  belongs_to :study_session
  belongs_to :word_part

  validates :status, inclusion: { in: %w[mastered needs_work] }
  validates :word_part_id, uniqueness: { scope: :study_session_id }
end
