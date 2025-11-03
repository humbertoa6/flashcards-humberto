# frozen_string_literal: true

class FlashcardReview < ApplicationRecord
  belongs_to :study_session
  belongs_to :word_part

  STATUSES = %w[mastered needs_work].freeze

  validates :status, inclusion: { in: STATUSES }
  validates :word_part_id, uniqueness: { scope: :study_session_id }

  scope :mastered, -> { where(status: "mastered") }
  scope :needs_work, -> { where(status: "needs_work") }

  def mastered?
    status == "mastered"
  end

  def needs_work?
    status == "needs_work"
  end
end
