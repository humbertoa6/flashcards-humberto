class WordPartsController < ApplicationController
  before_action :set_word_part, only: [:update_status]

  def index
    @phonic_level = PhonicsLevel.find(params[:phonics_level_id])

    if params[:search].present?
      @word_parts = WordPart.where(
        "phonics_level_id = ? AND label LIKE ?",
        params[:phonics_level_id],
        "%#{params[:search]}%"
      )
    else
      @word_parts = @phonic_level.word_parts
    end

    render json: @word_parts
  end

  def update_status
    if @word_part.update(status: params[:status])
      render json: { message: "Status updated", word_part: @word_part }, status: :ok
    else
      render json: { errors: @word_part.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def set_word_part
    @word_part = WordPart.find(params[:id])
  end
end
