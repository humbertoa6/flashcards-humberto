require "rails_helper"

RSpec.describe "FlashcardReviews", type: :request do
  describe "POST /study_sessions/:study_session_id/flashcard_reviews" do
    let!(:phonics_level) { PhonicsLevel.create!(level_number: 1) }
    let!(:session) { StudySession.create!(phonics_level: phonics_level, started_at: Time.current) }
    let!(:word_part) { WordPart.create!(label: "cat", phonics_level: phonics_level, position: 1) }

    it "creates a new flashcard review for a word part" do
      post "/study_sessions/#{session.id}/flashcard_reviews", params: {
        word_part_id: word_part.id,
        status: "mastered"
      }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Review recorded")
      expect(json["review"]["status"]).to eq("mastered")
      expect(json["review"]["word_part_id"]).to eq(word_part.id)
      expect(json["review"]["study_session_id"]).to eq(session.id)
    end

    it "updates existing review instead of creating duplicate" do
      FlashcardReview.create!(
        study_session: session,
        word_part: word_part,
        status: "needs_work",
        reviewed_at: 1.hour.ago
      )

      expect {
        post "/study_sessions/#{session.id}/flashcard_reviews", params: {
          word_part_id: word_part.id,
          status: "mastered"
        }
      }.not_to change(FlashcardReview, :count)

      review = FlashcardReview.find_by(study_session: session, word_part: word_part)
      expect(review.status).to eq("mastered")
    end

    it "returns 422 if status is invalid" do
      post "/study_sessions/#{session.id}/flashcard_reviews", params: {
        word_part_id: word_part.id,
        status: "invalid_status"
      }

      expect(response).to have_http_status(:unprocessable_entity)
    end

    it "returns 404 if study session not found" do
      post "/study_sessions/9999/flashcard_reviews", params: {
        word_part_id: word_part.id,
        status: "mastered"
      }

      expect(response).to have_http_status(:not_found)
    end

    it "returns 404 if word part not found" do
      post "/study_sessions/#{session.id}/flashcard_reviews", params: {
        word_part_id: 9999,
        status: "mastered"
      }

      expect(response).to have_http_status(:not_found)
    end
  end
end
