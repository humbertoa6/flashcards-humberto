require "rails_helper"

RSpec.describe "WordParts", type: :request do
  let!(:phonics_level) { PhonicsLevel.create!(level_number: 1) }
  let!(:cat) { WordPart.create!(label: "cat", phonics_level: phonics_level, position: 1) }
  let!(:dog) { WordPart.create!(label: "dog", phonics_level: phonics_level, position: 2) }

  describe "GET /phonics_levels/:phonics_level_id/word_parts" do
    it "returns all word parts for the level" do
      get "/phonics_levels/#{phonics_level.id}/word_parts"

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)
      expect(json_response.size).to eq(2)
      expect(json_response.map { |wp| wp["label"] }).to contain_exactly("cat", "dog")
    end

    it "returns filtered results when search param is provided" do
      get "/phonics_levels/#{phonics_level.id}/word_parts", params: { search: "ca" }

      expect(response).to have_http_status(:ok)
      json_response = JSON.parse(response.body)
      expect(json_response.size).to eq(1)
      expect(json_response.first["label"]).to eq("cat")
    end

    it "returns word parts ordered by position" do
      get "/phonics_levels/#{phonics_level.id}/word_parts"

      json_response = JSON.parse(response.body)
      expect(json_response.first["label"]).to eq("cat")
      expect(json_response.second["label"]).to eq("dog")
    end

    context "when phonics level does not exist" do
      it "returns 404 status" do
        get "/phonics_levels/99999/word_parts"

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe "PATCH /word_parts/:id/update_status" do
    it "updates the status successfully" do
      patch "/word_parts/#{cat.id}/update_status", params: { status: "mastered" }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["message"]).to eq("Status updated")
      expect(json["word_part"]["status"]).to eq("mastered")
    end

    it "returns 422 if status is invalid" do
      patch "/word_parts/#{cat.id}/update_status", params: { status: "invalid_value" }

      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json["errors"]).to include("Status is not included in the list")
    end

    it "returns 404 if word part not found" do
      patch "/word_parts/99999/update_status", params: { status: "mastered" }

      expect(response).to have_http_status(:not_found)
    end
  end
end
