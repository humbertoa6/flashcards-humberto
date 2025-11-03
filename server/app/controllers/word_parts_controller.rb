class WordPartsController < ApplicationController
  before_action :set_phonics_level, only: :index
  before_action :set_word_part, only: :update_status

  def index
    word_parts = @phonics_level.word_parts
    word_parts = word_parts.where("label LIKE ?", "%#{params[:search]}%") if params[:search].present?

    render json: word_parts.order(:position)
  end

  def update_status
    @word_part.update!(status: params[:status])
    render json: { message: "Status updated", word_part: @word_part }, status: :ok
  end

  private

  def set_phonics_level
    @phonics_level = PhonicsLevel.find(params[:phonics_level_id])
  end

  def set_word_part
    @word_part = WordPart.find(params[:id])
  end
end
