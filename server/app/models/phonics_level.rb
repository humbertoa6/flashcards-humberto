# frozen_string_literal: true

class PhonicsLevel < ApplicationRecord
  has_many :word_parts, dependent: :destroy
  has_many :study_sessions, dependent: :destroy

  validates :level_number,
            numericality: { greater_than_or_equal_to: 1 },
            presence: true,
            uniqueness: true

  # Used for stats display
  def word_part_count
    word_parts.size
  end
end
