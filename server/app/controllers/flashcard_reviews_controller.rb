class FlashcardReviewsController < ApplicationController
  def create
    session = StudySession.find(params[:study_session_id])
    review = session.flashcard_reviews.find_or_initialize_by(word_part_id: params[:word_part_id])
    review.update!(status: params[:status], reviewed_at: Time.current)

    render json: { message: "Review recorded", review: review }, status: :ok
  end
end
