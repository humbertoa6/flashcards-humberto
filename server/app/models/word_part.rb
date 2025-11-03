# frozen_string_literal: true

class WordPart < ApplicationRecord
  belongs_to :phonics_level

  enum :status, { mastered: "mastered", needs_work: "needs_work" }, validate: { allow_nil: true }

  validates :label, presence: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true

  scope :ordered, -> { order(:position) }
end
