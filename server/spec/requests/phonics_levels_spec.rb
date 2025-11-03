require "rails_helper"

RSpec.describe "PhonicsLevels", type: :request do
  describe "GET /phonics_levels" do
    let!(:level1) { PhonicsLevel.create!(level_number: 1) }
    let!(:level2) { PhonicsLevel.create!(level_number: 2) }
    let!(:level3) { PhonicsLevel.create!(level_number: 3) }

    before do
      WordPart.create!(label: "cat", phonics_level: level1, position: 1)
      WordPart.create!(label: "dog", phonics_level: level1, position: 2)
      WordPart.create!(label: "fish", phonics_level: level2, position: 1)
    end

    it "returns all phonics levels with word part counts" do
      get "/phonics_levels"

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)

      expect(json.size).to eq(3)
      expect(json.first.keys).to include("id", "level_number", "word_part_count")

      level1_data = json.find { |l| l["level_number"] == 1 }
      expect(level1_data["word_part_count"]).to eq(2)

      level2_data = json.find { |l| l["level_number"] == 2 }
      expect(level2_data["word_part_count"]).to eq(1)
    end

    it "orders levels by level_number by default" do
      get "/phonics_levels"

      json = JSON.parse(response.body)
      expect(json.map { |l| l["level_number"] }).to eq([1, 2, 3])
    end

    it "orders levels by specified param (DESC)" do
      get "/phonics_levels", params: { order_by: "level_number DESC" }

      json = JSON.parse(response.body)
      expect(json.map { |l| l["level_number"] }).to eq([3, 2, 1])
    end

    it "filters by min_level param" do
      get "/phonics_levels", params: { min_level: 2 }

      json = JSON.parse(response.body)
      expect(json.map { |l| l["level_number"] }).to eq([2, 3])
    end

    it "returns empty array if no levels match min_level" do
      get "/phonics_levels", params: { min_level: 10 }

      json = JSON.parse(response.body)
      expect(json).to eq([])
    end

    it "handles SQL injection attempts safely" do
      # should not break or raise an error
      get "/phonics_levels", params: { min_level: "1; DROP TABLE phonics_levels;" }

      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json).not_to be_empty
    end
  end
end
