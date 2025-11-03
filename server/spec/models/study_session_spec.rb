require "rails_helper"

RSpec.describe StudySession, type: :model do
  let!(:level) { PhonicsLevel.create!(level_number: 1) }
  let!(:word_part) { WordPart.create!(phonics_level: level, label: "a") }

  describe "associations" do
    it "belongs to a phonics level" do
      session = StudySession.create!(phonics_level: level, started_at: Time.current)
      expect(session.phonics_level).to eq(level)
    end

    it "has many flashcard reviews" do
      session = StudySession.create!(phonics_level: level, started_at: Time.current)
      review = FlashcardReview.create!(study_session: session, word_part: word_part, status: "mastered", reviewed_at: Time.current)
      expect(session.flashcard_reviews).to include(review)
    end

    it "destroys dependent flashcard reviews" do
      session = StudySession.create!(phonics_level: level, started_at: Time.current)
      FlashcardReview.create!(study_session: session, word_part: word_part, status: "mastered", reviewed_at: Time.current)

      expect { session.destroy }.to change { FlashcardReview.count }.by(-1)
    end
  end

  describe "validations" do
    it "requires started_at" do
      invalid_session = StudySession.new(phonics_level: level, started_at: nil)
      expect(invalid_session).not_to be_valid
    end
  end

  describe "instance methods" do
    let!(:session) { StudySession.create!(phonics_level: level, started_at: Time.current) }

    describe "#duration_seconds" do
      it "returns nil if ended_at is nil" do
        expect(session.duration_seconds).to be_nil
      end

      it "returns difference between ended_at and started_at" do
        session.update!(ended_at: session.started_at + 120)
        expect(session.duration_seconds).to eq(120)
      end
    end
  describe "#total_reviews" do
      it "returns number of reviews" do
        3.times do |i|
          part = WordPart.create!(phonics_level: level, label: "part_#{i}")
          FlashcardReview.create!(study_session: session, word_part: part, status: "mastered", reviewed_at: Time.current)
        end
        expect(session.total_reviews).to eq(3)
      end
    end

    describe "#mastered_percentage" do
      it "returns 100 if all mastered" do
        2.times do |i|
          part = WordPart.create!(phonics_level: level, label: "mastered_#{i}")
          FlashcardReview.create!(study_session: session, word_part: part, status: "mastered", reviewed_at: Time.current)
        end
        expect(session.mastered_percentage).to eq(100.0)
      end

      it "returns 50 if half mastered" do
        part1 = WordPart.create!(phonics_level: level, label: "a")
        part2 = WordPart.create!(phonics_level: level, label: "b")

        FlashcardReview.create!(study_session: session, word_part: part1, status: "mastered", reviewed_at: Time.current)
        FlashcardReview.create!(study_session: session, word_part: part2, status: "needs_work", reviewed_at: Time.current)

        expect(session.mastered_percentage).to eq(50.0)
      end
    end
  end
end
