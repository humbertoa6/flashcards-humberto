require "rails_helper"

RSpec.describe FlashcardReview, type: :model do
  let!(:level) { PhonicsLevel.create!(level_number: 1) }
  let!(:word_part) { WordPart.create!(phonics_level: level, label: "a") }
  let!(:session) { StudySession.create!(phonics_level: level, started_at: Time.current) }

  describe "associations" do
    it { is_expected.to belong_to(:study_session) }
    it { is_expected.to belong_to(:word_part) }
  end

  describe "validations" do
    it "is valid with valid attributes" do
      review = FlashcardReview.new(
        study_session: session,
        word_part: word_part,
        status: "mastered",
        reviewed_at: Time.current
      )
      expect(review).to be_valid
    end

    it "is invalid without a valid status" do
      review = FlashcardReview.new(
        study_session: session,
        word_part: word_part,
        status: "invalid_value",
        reviewed_at: Time.current
      )
      expect(review).not_to be_valid
      expect(review.errors[:status]).to include("is not included in the list")
    end

    it "is invalid without a status" do
      review = FlashcardReview.new(
        study_session: session,
        word_part: word_part,
        status: nil,
        reviewed_at: Time.current
      )
      expect(review).not_to be_valid
      expect(review.errors[:status]).to include("is not included in the list")
    end

    it "validates uniqueness of word_part within a study_session" do
      FlashcardReview.create!(
        study_session: session,
        word_part: word_part,
        status: "mastered",
        reviewed_at: Time.current
      )

      duplicate = FlashcardReview.new(
        study_session: session,
        word_part: word_part,
        status: "needs_work",
        reviewed_at: Time.current
      )

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:word_part_id]).to include("has already been taken")
    end

    it "allows same word_part in a different session" do
      another_session = StudySession.create!(phonics_level: level, started_at: Time.current)
      FlashcardReview.create!(
        study_session: session,
        word_part: word_part,
        status: "mastered",
        reviewed_at: Time.current
      )

      review = FlashcardReview.new(
        study_session: another_session,
        word_part: word_part,
        status: "needs_work",
        reviewed_at: Time.current
      )

      expect(review).to be_valid
    end
  end
end
