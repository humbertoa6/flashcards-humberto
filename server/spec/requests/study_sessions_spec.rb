require "rails_helper"

RSpec.describe "StudySessions", type: :request do
  let!(:phonics_level) { PhonicsLevel.create!(level_number: 1) }

  describe "POST /study_sessions" do
    it "creates a new study session for a valid level" do
      post "/study_sessions", params: { phonics_level_id: phonics_level.id }

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["phonics_level_id"]).to eq(phonics_level.id)
      expect(json["started_at"]).to be_present
      expect(json["ended_at"]).to be_nil
    end

    it "returns 404 if phonics level does not exist" do
      post "/study_sessions", params: { phonics_level_id: 99999 }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "PATCH /study_sessions/:id/end" do
    let!(:study_session) { StudySession.create!(phonics_level: phonics_level, started_at: Time.current) }

    it "ends the session and returns duration" do
      patch "/study_sessions/#{study_session.id}/end"

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Session ended")
      expect(json["duration"]).to be_a(Integer)
      expect(study_session.reload.ended_at).to be_present
    end

    it "returns 404 if study session not found" do
      patch "/study_sessions/99999/end"
      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /study_sessions/:id" do
    let!(:study_session) { StudySession.create!(phonics_level: phonics_level, started_at: Time.current, ended_at: Time.current + 60) }

    before do
      wp1 = WordPart.create!(phonics_level: phonics_level, label: "cat", position: 1)
      wp2 = WordPart.create!(phonics_level: phonics_level, label: "dog", position: 2)
      FlashcardReview.create!(study_session: study_session, word_part: wp1, status: "mastered", reviewed_at: Time.current)
      FlashcardReview.create!(study_session: study_session, word_part: wp2, status: "needs_work", reviewed_at: Time.current)
    end

    it "returns session details including stats" do
      get "/study_sessions/#{study_session.id}"

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)

      expect(json["id"]).to eq(study_session.id)
      expect(json["level"]).to eq(phonics_level.level_number)
      expect(json["duration_seconds"]).to be_a(Integer)
      expect(json["total_reviews"]).to eq(2)
      expect(json["mastered_percentage"]).to eq(50.0)
    end

    it "returns 404 if session does not exist" do
      get "/study_sessions/99999"
      expect(response).to have_http_status(:not_found)
    end
  end
end
