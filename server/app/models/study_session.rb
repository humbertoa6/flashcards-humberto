class StudySession < ApplicationRecord
  belongs_to :phonics_level
  has_many :flashcard_reviews, dependent: :destroy

  validates :started_at, presence: true

  def duration_seconds
    return unless ended_at
    (ended_at - started_at).to_i
  end

  def total_reviews
    flashcard_reviews.count
  end

  def mastered_percentage
    return 0 if total_reviews.zero?
    mastered = flashcard_reviews.where(status: "mastered").count
    ((mastered.to_f / total_reviews) * 100).round(1)
  end
end
